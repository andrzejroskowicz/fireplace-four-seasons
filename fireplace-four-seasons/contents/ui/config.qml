import QtQuick
import "I18n.js" as I18n
import QtQuick.Controls as Controls
import org.kde.kirigami as Kirigami
import QtQuick.Layouts
import "Sky.js" as Sky

Kirigami.FormLayout {
    id: root
    readonly property var labels: I18n.strings(Qt.uiLanguage, Qt.locale().uiLanguages)
    twinFormLayouts: parentLayout
    property alias formLayout: root
    property alias cfg_SeasonChoice: selection.currentIndex
    property alias cfg_UseTime: clockToggle.checked
    property alias cfg_UseWeather: weatherToggle.checked
    property alias cfg_Coordinates: coords.text
    property alias cfg_Animate: motion.checked
    property alias cfg_Wildlife: animals.checked
    property alias cfg_Sound: audioSwitch.checked
    property alias cfg_Ambient: ambient.checked
    property int cfg_AmbientVolume: 42
    property int cfg_Volume: 55

    Controls.ComboBox {
        id: selection
        Kirigami.FormData.label: root.labels.season
        model: root.labels.seasons
        currentIndex: 0
        Layout.preferredWidth: Kirigami.Units.gridUnit * 15
        Accessible.name: root.labels.selectSeason
    }
    Controls.CheckBox {
        id: clockToggle
        text: root.labels.time
        checked: true
    }
    Controls.CheckBox {
        id: weatherToggle
        text: root.labels.weather
        checked: false
    }
    Controls.Label {
        Layout.preferredWidth: Kirigami.Units.gridUnit * 19
        wrapMode: Text.WordWrap
        text: selection.currentIndex === 0
              ? root.labels.autoHint
              : selection.currentIndex === 4 && !clockToggle.checked && !weatherToggle.checked
                ? root.labels.winterHint
                : root.labels.manualHint
    }
    Controls.TextField {
        id: coords
        Kirigami.FormData.label: root.labels.coordinates
        visible: clockToggle.checked || weatherToggle.checked || selection.currentIndex === 0 || (motion.checked && (animals.checked || ambient.checked))
        text: "51.11, 17.04"
        maximumLength: 40
        onTextEdited: { root.cancelLookup(); root.notice="" }
        placeholderText: "51.11, 17.04"
        Layout.preferredWidth: Kirigami.Units.gridUnit * 15
    }
    Controls.Label {
        Layout.preferredWidth: Kirigami.Units.gridUnit * 19
        visible: coords.visible
        wrapMode: Text.WordWrap
        text: !Sky.site(coords.text) ? root.labels.invalid
              : ((coords.text.trim() === "51.11, 17.04" ? "Wrocław. " : "") +
                 (weatherToggle.checked ? root.labels.online.arg(Sky.fireThreshold) : root.labels.local))
    }
    property string method: ""
    property string notice: ""
    property bool fallback: false
    property var lookup: null
    function cancelLookup() {
        deadline.stop()
        method = ""
        if (lookup) {
            const req = lookup
            lookup = null
            req.onreadystatechange = function() {}
            req.abort()
        }
        device.active = false
    }
    function located(lat,lon) {
        if (!method) return
        const ip = method==="ip"
        cancelLookup()
        if (Sky.valid(lat) && Sky.valid(lon) && Math.abs(lat)<=90 && Math.abs(lon)<=180) {
            coords.text = lat.toFixed(2)+", "+lon.toFixed(2)
            fallback = false
            notice = ip ? root.labels.ipSuccess : root.labels.success
        } else {
            fallback = true
            notice = ip ? root.labels.ipError
                : root.labels.error
        }
    }
    function detect() {
        if (method) { cancelLookup(); notice = ""; return }
        notice = root.labels.waiting
        method = "system"
        deadline.restart()
        device.active = true
    }
    function byIp() {
        if (method) return
        notice = root.labels.ipWaiting
        method = "ip"
        deadline.restart()
        const req = new XMLHttpRequest()
        lookup = req
        req.onreadystatechange = function() {
            if (req.readyState!==XMLHttpRequest.DONE || lookup!==req) return
            lookup = null
            try {
                const data = JSON.parse(req.responseText)
                if (req.status===200 && data.success===true) {
                    located(data.latitude,data.longitude)
                    return
                }
            } catch (e) {}
            located(null,null)
        }
        try {
            req.open("GET","https://ipwho.is/?fields=success,latitude,longitude")
            req.send()
        } catch(e) { located(null,null) }
    }
    Loader {
        id: device
        active: false
        visible: false
        source: "Locator.qml"
        onLoaded: item.request(function(lat,lon) {
            if (root.method==="system") root.located(lat,lon)
        })
        onStatusChanged: if(status===Loader.Error) root.located(null,null)
    }
    Timer { id: deadline; interval: 15000; onTriggered: root.located(null,null) }
    Component.onDestruction: cancelLookup()
    Controls.Button {
        visible: coords.visible
        icon.name: root.method ? "process-stop" : "find-location"
        text: root.method ? root.labels.cancel : root.labels.detect
        onClicked: root.detect()
    }
    Controls.Button {
        visible: coords.visible && root.fallback && root.method===""
        text: root.labels.byIp
        onClicked: root.byIp()
    }
    Controls.Label {
        visible: coords.visible && root.notice!==""
        Layout.preferredWidth: Kirigami.Units.gridUnit * 19
        wrapMode: Text.WordWrap
        text: root.notice
    }


    Controls.CheckBox {
        id: motion
        text: root.labels.animate
        checked: true
    }
    Controls.CheckBox {
        id: animals
        text: root.labels.wildlife
        checked: true
        enabled: motion.checked
        Controls.ToolTip.visible: hovered
        Controls.ToolTip.delay: 600
        Controls.ToolTip.text: root.labels.animalsHint
    }
    Controls.CheckBox {
        id: ambient
        text: root.labels.ambient
        enabled: motion.checked
    }
    Controls.Slider {
        id: ambientLevel
        Kirigami.FormData.label: root.labels.ambientVolume
        visible: ambient.checked
        enabled: motion.checked
        from: 0
        to: 100
        stepSize: 1
        value: root.cfg_AmbientVolume
        onMoved: root.cfg_AmbientVolume=Math.round(value)
    }
    Controls.CheckBox {
        id: audioSwitch
        text: root.labels.fire
        enabled: motion.checked
    }
    Controls.Slider {
        id: volume
        Kirigami.FormData.label: root.labels.volume
        enabled: audioSwitch.enabled && audioSwitch.checked
        from: 0
        to: 100
        stepSize: 1
        value: root.cfg_Volume
        onMoved: root.cfg_Volume = Math.round(value)
    }
}
