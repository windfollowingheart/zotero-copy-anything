import { getPref } from "../utils/prefs";

function showCopyResult(text: string, type: "success" | "error" = "success") {
  new ztoolkit.ProgressWindow(addon.data.config.addonName)
    .createLine({
      text,
      type,
      progress: 100,
    })
    .show();
}

async function runProcess(path: string, args: string[]) {
  try {
    const result = await Zotero.Utilities.Internal.exec(path, args);
    if (result === true) {
      return true;
    }
    console.log(`Execute failed: ${path}`, result);
    return false;
  } catch (error) {
    console.log(`Execute failed: ${path}`, error);
    return false;
  }
}

async function copyFiles(filePaths: string[]) {
  if (filePaths.length === 0) {
    showCopyResult("❌ Copy Failed! No local attachment files found.", "error");
    return false;
  }

  const binaryFileInfo = await getBinaryFilePath();
  if (!binaryFileInfo.isExist) {
    showCopyResult(
      "❌ Copy Failed! Please download the binary file first.",
      "error",
    );
    return false;
  }
  const binaryFilePath = binaryFileInfo.saveFilePath;

  if (await runProcess(binaryFilePath, filePaths)) {
    showCopyResult("✅ Copied Successfully!");
    return true;
  } else {
    showCopyResult("❌ Copy Failed!", "error");
    return false;
  }
}

async function getBinaryFilePath(): Promise<BinaryFileInfo> {
  let downloadUrl = "";
  const binaryFileInfo: BinaryFileInfo = {
    downloadUrl: "",
    saveFilePath: "",
    isExist: false,
  };

  const saveDir = PathUtils.join(
    Zotero.DataDirectory.dir,
    "storage",
    "zotero-copy-anything",
  );
  let saveFilePath = "";
  if (Zotero.isWin) {
    downloadUrl =
      "https://gitee.com/windheartyolo/zotero-copy-anything/releases/download/binary/copyfiles.exe";
    saveFilePath = PathUtils.join(saveDir, "copyfiles.exe");
  } else if (Zotero.isMac) {
    downloadUrl = `${rootURI}content/bin/copyfiles-mac.bin`;
    saveFilePath = PathUtils.join(saveDir, "copyfiles-mac-universal");
  } else if (Zotero.isLinux) {
    downloadUrl =
      "https://gitee.com/windheartyolo/zotero-copy-anything/releases/download/binary/copyfiles-linux";
    saveFilePath = PathUtils.join(saveDir, "copyfiles-linux");
  } else {
    console.log("Unsupported platform");
    throw new Error("Unsupported platform");
  }
  binaryFileInfo.isExist = await IOUtils.exists(saveFilePath);
  binaryFileInfo.downloadUrl = downloadUrl;
  binaryFileInfo.saveFilePath = saveFilePath;
  return binaryFileInfo;
}

async function downloadBinaryFile(): Promise<boolean> {
  const binaryFileInfo = await getBinaryFilePath();
  if (binaryFileInfo.isExist) {
    console.log("Binary file already exist");
    return true;
  }
  const downloadUrl = binaryFileInfo.downloadUrl;
  const saveFilePath = binaryFileInfo.saveFilePath;
  const response = await fetch(downloadUrl);
  if (!response.ok) {
    console.log("Download binary file failed");
    return false;
  }

  const arrayBuffer = await response.arrayBuffer();
  const uint8Array = new Uint8Array(arrayBuffer);
  const saveDir = PathUtils.parent(saveFilePath);
  if (!saveDir) {
    console.log("Failed to resolve binary save directory");
    return false;
  }
  await IOUtils.makeDirectory(saveDir, {
    createAncestors: true,
    ignoreExisting: true,
  });
  if (await IOUtils.write(saveFilePath, uint8Array)) {
    if (Zotero.isMac || Zotero.isLinux) {
      const chmodPaths = ["/bin/chmod", "/usr/sbin/chmod", "/usr/bin/chmod"];
      let chmodPath = "";
      for (const chmodPath_ of chmodPaths) {
        if (await IOUtils.exists(chmodPath_)) {
          chmodPath = chmodPath_;
          break;
        }
      }
      if (chmodPath === "") {
        console.log("Chmod command not found");
        return false;
      }
      console.log(`Set binary file permission by ${chmodPath}`);
      if (!(await runProcess(chmodPath, ["755", saveFilePath]))) {
        console.log("Set binary file permission failed");
        return false;
      }
    }
    console.log("Save binary file successfully");
    return true;
  } else {
    console.log("Save binary file failed");
    return false;
  }
}

async function copyFilesByExternalExtension(filePaths: string[]) {
  // 获取用户~目录
  // This property is deprecated. use FileUtils.getDir("Home", []).path instead.
  // const OS = Zotero.getMainWindow().OS;
  // const home = OS.Constants.Path.homeDir;
  const { FileUtils } = ChromeUtils.importESModule(
    "resource://gre/modules/FileUtils.sys.mjs",
  );
  const home = FileUtils.getDir("Home", []).path;
  const targetPath = PathUtils.join(
    home,
    "zotero-copy-anything",
    "config.json",
  );
  console.log(targetPath);
  if (!(await IOUtils.exists(targetPath))) {
    showCopyResult("❌ Copy Failed!", "error");
    return;
  }
  const config = await IOUtils.readJSON(targetPath);
  console.log(config);

  const port = config.port;
  console.log(port);
  if (!port) {
    console.log("Port not found");
    showCopyResult("❌ Copy Failed!", "error");
    return;
  }
  try {
    // 发送http请求
    const response = await fetch(`http://localhost:${port}/copyfiles`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        file_path_list: filePaths,
      }),
    });

    if (!response.ok) {
      console.log("Copy files failed");
      showCopyResult("❌ Copy Failed!", "error");
      return;
    }
    console.log(await response.json());

    showCopyResult("✅ Copy Success!");
  } catch (error) {
    console.log("Copy files failed", error);
    showCopyResult("❌ Copy Failed!", "error");
  }
}

function getLocalAttachmentPath(item: Zotero.Item) {
  try {
    const path = item.getFilePath();
    return typeof path === "string" && path.length > 0 ? path : undefined;
  } catch (error) {
    console.log("Failed to get attachment path", item.id, error);
    return undefined;
  }
}

async function copyItems(items: Zotero.Item[]) {
  const copyList: string[] = [];
  for (const item of items) {
    if (item.isAttachment()) {
      const path = getLocalAttachmentPath(item);
      if (path) {
        copyList.push(path);
      }
    } else {
      const attachmentIds = item.getAttachments();
      for (const attachmentId of attachmentIds) {
        const attachmentItem = Zotero.Items.get(attachmentId);
        if (attachmentItem.isAttachment()) {
          const path = getLocalAttachmentPath(attachmentItem);
          if (path) {
            copyList.push(path);
          }
        }
      }
    }
  }
  // console.log(copyList);
  // 过滤掉不是.pdf的
  // const pdfList = copyList.filter((item) => item.endsWith(".pdf"));
  const pdfList = Array.from(new Set(copyList));
  // 判断文件是否在本地存在
  const existList = (
    await Promise.all(
      pdfList.map(async (item) => ({
        path: item,
        exists: await IOUtils.exists(item),
      })),
    )
  )
    .filter(({ exists }) => exists)
    .map(({ path }) => path);
  console.log(existList);
  // 复制文件
  if (getPref("manually-launch-executable-file")) {
    await copyFilesByExternalExtension(existList);
  } else {
    await copyFiles(existList);
  }
  // await copyFilesByExternalExtension(existList);
}

/**
 * 纯键盘按键监听函数 - 仅监听并输出按下的按键信息
 * 无注册逻辑，实时反馈按下的所有键（修饰键+普通键）
 */
function listenKeyboardKeys(
  win: Window,
  callback: (keyInfo: KeyboardEvent) => void,
) {
  // 键盘按下事件处理函数
  const handleKeyDown = (ev: KeyboardEvent) => {
    // 1. 基础按键信息
    const keyInfo = {
      // 原始按键名（区分大小写，如 "L"、"S"、"Enter"）
      rawKey: ev.key,
      // 小写按键名（统一格式）
      key: ev.key.toLowerCase(),
      // 修饰键状态
      modifiers: {
        shift: ev.shiftKey, // Shift键是否按下
        ctrl: ev.ctrlKey, // Ctrl键是否按下
        alt: ev.altKey, // Alt键是否按下
        meta: ev.metaKey, // Meta键（Win/Command）是否按下
      },
      // 按键码（兼容老浏览器）
      keyCode: ev.keyCode,
      // 是否是功能键（F1-F12）
      isFunctionKey: ev.key.startsWith("F") && !isNaN(Number(ev.key.slice(1))),
    } as any;

    // 2. 格式化输出（方便查看）
    const pressedModifiers = [];
    if (keyInfo.modifiers.ctrl) pressedModifiers.push("Ctrl");
    if (keyInfo.modifiers.shift) pressedModifiers.push("Shift");
    if (keyInfo.modifiers.alt) pressedModifiers.push("Alt");
    if (keyInfo.modifiers.meta) pressedModifiers.push("Meta(Win/Command)");

    // 拼接最终提示文本
    let logText = `按下了：`;
    if (pressedModifiers.length > 0) {
      logText += `${pressedModifiers.join("+")}+${keyInfo.rawKey}`;
    } else {
      logText += keyInfo.rawKey;
    }

    // 3. 控制台输出（清晰易读）
    // console.log("=== 键盘按键信息 ===");
    // console.log(logText);
    // console.log("完整信息：", keyInfo);
    // console.log("--------------------");

    callback(keyInfo);

    // 可选：阻止默认行为（如不想让Ctrl+S触发浏览器保存，可取消注释）
    // ev.preventDefault();
  };

  // 绑定键盘按下事件（监听整个文档）
  // Zotero.getMainWindow().document.addEventListener("keydown", handleKeyDown);
  win.document.addEventListener("keydown", handleKeyDown);

  // 返回取消监听的函数（方便后续停止监听）
  return function stopListening() {
    // Zotero.getMainWindow().document.removeEventListener(
    //   "keydown",
    //   handleKeyDown,
    // );
    win.document.removeEventListener("keydown", handleKeyDown);
    // console.log("已停止监听键盘按键");
  };
}

export {
  copyFiles,
  getBinaryFilePath,
  downloadBinaryFile,
  copyItems,
  listenKeyboardKeys,
};
