<div align="center">
  <img src="asserts/zotero-copy-anything.png" width="50%" />

# Zotero Copy Anything

</div>

# Download

- [github](https://github.com/windfollowingheart/zotero-copy-anything/releases/download/v1.0.7/zotero-copy-anything.xpi)
- [gitee](https://gitee.com/windheartyolo/zotero-copy-anything/releases/download/v1.0.7/zotero-copy-anything.xpi)

# How to use?

## Copy item attachment to clipboard.

<div align="center">
  <img src="asserts/1.png" width="100%" />
  <img src="asserts/4.png" width="100%" />
</div>

CTRL+V can paste the attachment to the clipboard.

<div align="center">
  <img src="asserts/2.png" width="100%" />
</div>

If the item is not synchronized to the local, it cannot be copied.

<div align="center">
  <img src="asserts/3.png" width="100%" />
</div>

## Register the copy shortcut.

Click the "Register Copy Shortcut" button, and then press the shortcut key combination you want to use.

This shortcut can only copy selected items.

<div align="center">
  <img src="asserts/5.png" width="100%" />
</div>

## Download Binary File.

On Windows and Linux, the plugin requires binary files to run, which need to be downloaded from the internet. If the download fails, you can also manually download and place them in the specified directory. Then restart Zotero.

On macOS, the plugin ships a universal helper binary to copy file references to the clipboard. The legacy downloaded `copyfiles-mac` binary is no longer required, which avoids Apple Silicon compatibility issues when Rosetta is not installed.

### Get the specified directory

`{ZOTERO_DATA_DIR}/storage/zotero-copy-anything`
`ZOTERO_DATA_DIR` can be obtained as follows:

<div align="center">
  <img src="asserts/6.png" width="100%" />
</div>
if the directory: `zotero-copy-anything` does not exist, create it.

### Binary file download links

- Windows: [windows](https://gitee.com/windheartyolo/zotero-copy-anything/releases/download/binary/copyfiles.exe)
- Linux: [linux](https://gitee.com/windheartyolo/zotero-copy-anything/releases/download/binary/copyfiles-linux)

# Support Platform

- Windows
- MacOS
- Linux

## Linux

need to install `xclip` and `wl-clipboard`

# Features

- Copy item attachment to clipboard.
- Support multiple attachments copy.
- Support multiple attachment formats.

# Manualually launch the executable file

Due to permission limitations of Zotero, the API that uses plugins to spawn subprocesses and run external executable files is unstable. If errors occur during copying, try enabling this option.

<div align="center">
  <img src="asserts/7.png" width="100%" />
</div>

## Executable file download links

only support windows currently

- Windows: [windows](https://gitee.com/windheartyolo/zotero-copy-anything/releases/download/manual_executable/zotero-copy-anything.exe)

Download the executable and start it. Then you can copy in Zotero software.

Detail: [README_manual_exe.md](doc/README_manual_exe.md)

# Star History

[![Star History Chart](https://api.star-history.com/svg?repos=windfollowingheart/zotero-copy-anything&type=Date)](https://star-history.com/#windfollowingheart/zotero-copy-anything&Date)

# Thanks

- [Zotero Plugin Template](https://github.com/windingwind/zotero-plugin-template)

---
