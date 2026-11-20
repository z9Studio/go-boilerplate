//go:build darwin

package desktop

/*
#cgo CFLAGS: -x objective-c -fobjc-arc
#cgo LDFLAGS: -framework Cocoa

#import <Cocoa/Cocoa.h>
#include <stdlib.h>

// Same trick as kora-os: macOS restores a status item's position from
// "NSStatusItem Preferred Position <autosaveName>" (points from the right edge).
// Writing Battery's position + one slot and then naming our item places it
// right next to the battery — visible even on notched Macs whose crowded
// menu bars push new items behind the notch.
static void pinTrayNextToBatteryNative(const char* cname) {
    NSString *name = [NSString stringWithUTF8String:cname];
    NSDictionary *cc = [[NSUserDefaults standardUserDefaults] persistentDomainForName:@"com.apple.controlcenter"];
    NSNumber *battery = cc[@"NSStatusItem Preferred Position Battery"];
    NSInteger position = (battery != nil && [battery integerValue] > 0) ? [battery integerValue] + 38 : 240;
    [[NSUserDefaults standardUserDefaults] setInteger:position
                                               forKey:[@"NSStatusItem Preferred Position " stringByAppendingString:name]];

    dispatch_async(dispatch_get_main_queue(), ^{
        @autoreleasepool {
            for (NSWindow *window in [NSApp windows]) {
                if (![window isKindOfClass:NSClassFromString(@"NSStatusBarWindow")]) continue;
                id item = [window valueForKey:@"statusItem"];
                if ([item isKindOfClass:[NSStatusItem class]]) {
                    [(NSStatusItem *)item setAutosaveName:name];
                }
            }
        }
    });
}
*/
import "C"

import "unsafe"

// PinTrayNextToBattery moves the app's menu bar item next to the battery icon.
func PinTrayNextToBattery(autosaveName string) {
	cname := C.CString(autosaveName)
	defer C.free(unsafe.Pointer(cname))
	C.pinTrayNextToBatteryNative(cname)
}
