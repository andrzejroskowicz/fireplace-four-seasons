import QtQuick
import org.kde.plasma.workspace.dbus as DBus

// Loaded separately so older Plasma versions can use the clock fallback.
Item {
    id: signals
    signal resumed()
    DBus.SignalWatcher {
        busType: DBus.BusType.Session
        service: "org.freedesktop.ScreenSaver"
        path: "/ScreenSaver"
        iface: "org.freedesktop.ScreenSaver"
        function dbusActiveChanged(active) {
            if (!active) signals.resumed()
        }
    }
    DBus.SignalWatcher {
        busType: DBus.BusType.System
        service: "org.freedesktop.login1"
        path: "/org/freedesktop/login1"
        iface: "org.freedesktop.login1.Manager"
        function dbusPrepareForSleep(sleeping) {
            if (!sleeping) signals.resumed()
        }
    }
}
