#import <AppKit/AppKit.h>
#import <Foundation/Foundation.h>

int main(int argc, const char *argv[]) {
  @autoreleasepool {
    if (argc < 2) {
      fprintf(stderr, "Usage: copyfiles-mac <file> [file...]\n");
      return 2;
    }

    NSMutableArray<NSString *> *paths = [NSMutableArray array];
    NSFileManager *fileManager = [NSFileManager defaultManager];

    for (int i = 1; i < argc; i++) {
      NSString *path = [NSString stringWithUTF8String:argv[i]];
      if (![fileManager fileExistsAtPath:path]) {
        fprintf(stderr, "File does not exist: %s\n", argv[i]);
        continue;
      }
      [paths addObject:path];
    }

    if ([paths count] == 0) {
      fprintf(stderr, "No existing files to copy\n");
      return 3;
    }

    NSPasteboard *pasteboard = [NSPasteboard generalPasteboard];
    [pasteboard clearContents];
    [pasteboard declareTypes:@[NSFilenamesPboardType] owner:nil];

    return [pasteboard setPropertyList:paths forType:NSFilenamesPboardType] ? 0
                                                                            : 1;
  }
}
