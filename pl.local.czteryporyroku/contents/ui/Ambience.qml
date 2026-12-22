import QtQuick
import QtMultimedia
import "Sky.js" as Sky

Item {
    id: space
    objectName: "ambience"
    required property var weather
    required property real gain
    readonly property var sun: Sky.sun(weather.seasonTime,weather.location || {lat:51.11,lon:17.04})
    readonly property bool morning: sun[3]===0 && sun[2]<.12 && sun[0]<.99
    readonly property bool dusk: sun[3]===1 && sun[0]<.16
    readonly property real air: Math.min(1,weather.treeWind/12)
    readonly property real quiet: weather.online ? Math.max(0,1-weather.rain*1.6-air*.64) : 1
    readonly property bool flashing: weather.flash>.1
    onFlashingChanged: if(flashing) rumble.restart()
    Timer {
        id: rumble
        interval: 2700
        onTriggered: if(space.weather.storm && thunder.item) thunder.item.play()
    }
    component Bed: Loader {
        id: stream
        required property string sound
        required property real level
        property bool once: false
        property bool autoStart: true
        active: level>.0005
        Behavior on level { enabled: !stream.once; NumberAnimation { duration: 2300 } }
        sourceComponent: MediaPlayer {
            objectName: stream.sound
            source: Qt.resolvedUrl("../media/"+stream.sound+".opus")
            audioOutput: AudioOutput { volume: Math.max(0,Math.min(1,space.gain*stream.level)) }
            loops: stream.once ? 1 : MediaPlayer.Infinite
            Component.onCompleted: if(stream.autoStart) play()
        }
    }
    Bed { sound: "deszcz"; level: space.weather.online ? space.weather.rain : 0 }
    Bed { sound: "wiatr"; level: space.air*.94 }
    Bed { sound: "liscie"; level: space.weather.autumn*(space.weather.online ? space.air : .43)*space.quiet }
    Bed { sound: "ptaki"; level: space.morning ? space.weather.spring*space.quiet : 0 }
    Bed { sound: "swierszcze"; level: space.dusk ? space.weather.summer*space.quiet : 0 }
    Bed { id: thunder; sound: "grzmot"; once: true; autoStart: false; level: space.weather.storm ? .73 : 0 }
    Bed { sound: "sowa"; once: true; level: space.weather.owlPresent ? .91 : 0 }
}
