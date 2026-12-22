import QtQuick
import org.kde.plasma.plasmoid
import "Sky.js" as Sky

WallpaperItem {
    id: root
    clip: true
    readonly property bool useTime: root.configuration.UseTime === true
    readonly property bool useWeather: root.configuration.UseWeather === true
    readonly property int seasonChoice: root.configuration.SeasonChoice || 0
    readonly property bool original: !useTime && !useWeather && seasonChoice === 4
    readonly property bool fireLit: !useWeather || Sky.needsFire(conditions.reading)
    property real fireLevel: fireLit ? 1 : 0
    Behavior on fireLevel {
        enabled: conditions.ready && conditions.animate && !root.original
        NumberAnimation { duration: 2300; easing.type: Easing.InOutSine }
    }

    Item {
        id: room
        objectName: "room"
        width: Math.max(root.width, root.height * 16 / 10)
        height: width * 9 / 16
        x: (root.width - width) / 2
        y: root.height >= height ? root.height - height :
            (root.useWeather ? Math.max(-height * .007, (root.height-height)/2) : (root.height-height)/2)
        readonly property real extra: Math.max(0, y * 1672 / Math.max(1,width))

        Image {
            anchors.fill: parent
            source: root.original ? "../media/standard.jpg" : "../media/zima.jpg"
            fillMode: Image.Stretch
        }

        Loader {
            id: player
            anchors.fill: parent
            active: root.configuration.Animate === true && root.fireLevel > 0
            source: root.original ? "Original.qml" : "Fireplace.qml"
        }
        Binding {
            target: player.item
            property: "soundEnabled"
            value: root.configuration.Sound === true && root.fireLevel > 0
            when: player.status === Loader.Ready
        }
        Binding {
            target: player.item
            property: "volumeLevel"
            value: root.configuration.Volume / 100 * root.fireLevel
            when: player.status === Loader.Ready
        }
        // Only run both players while fading between the lit and unlit room.
        Loader {
            anchors.fill: parent
            active: root.fireLevel < 1
            opacity: 1 - root.fireLevel
            sourceComponent: Item {
                Image {
                    anchors.fill: parent
                    source: "../media/lato.jpg"
                    visible: !unlitMovie.item || !unlitMovie.item.hasFrame
                }
                Loader {
                    id: unlitMovie
                    anchors.fill: parent
                    active: root.configuration.Animate === true
                    sourceComponent: Fireplace { unlit: true }
                }
            }
        }
        Loader {
            active: room.extra > .001
            width: parent.width
            y: -width * 114 / 1587
            height: width * 154 / 1587
            sourceComponent: ShaderEffect {
                property var source: joists
                Image { id: joists; visible: false; source: "../media/belki.png" }
                fragmentShader: "beams.frag.qsb"
            }
        }
        Loader {
            active: root.visible && conditions.animate && root.configuration.Ambient === true
            sourceComponent: Ambience {
                weather: conditions
                gain: root.configuration.AmbientVolume / 100
            }
        }
        Heat {
            x: room.width * 600 / 1672
            y: room.height * 300 / 941
            width: room.width * 480 / 1672
            height: room.height * 340 / 941
            opacity: root.fireLevel
            motionEnabled: root.configuration.Animate === true
            readonly property bool heating: root.useWeather && root.fireLit && !!conditions.reading
            power: heating ? Sky.clamp((Sky.fireThreshold-conditions.reading.temperature_2m)/30) : 0
            wood: heating && conditions.reading.temperature_2m<=-10 ? 1 : 0
        }
        // Indirect light from the windows fades gently across the furniture.
        Rectangle {
            anchors.fill: parent
            anchors.topMargin: -Math.max(0, room.y)
            visible: opacity > 0
            opacity: conditions.flash * .078
            gradient: Gradient {
                orientation: Gradient.Horizontal
                GradientStop { position: 0; color: "#b5d3ff" }
                GradientStop { position: .5; color: "#20b5d3ff" }
                GradientStop { position: 1; color: "#b5d3ff" }
            }
        }
        Loader {
            id: gauge
            active: root.useWeather
            width: room.width * (197 + Math.min(42, room.extra * .41)) / 1672
            height: width
            x: room.width * 845 / 1672 - width / 2
            y: room.height * (9 - room.extra * .73) / 941
            sourceComponent: Barometer {
                reading: conditions.reading
                statusText: conditions.state
                animate: conditions.animate
            }
        }
        Weather {
            id: conditions
            objectName: "conditions"
            anchors.fill: parent
            wildlifeEnabled: root.configuration.Wildlife !== false
            visible: !root.original || guestsPresent
            animate: root.configuration.Animate === true
            coordinates: root.configuration.Coordinates || "51.11, 17.04"
            mode: root.original ? -1 : (root.useWeather ? (root.useTime ? 0 : 7) : (root.useTime ? 3 : 8))
            choice: root.seasonChoice
        }
        Loader {
            anchors.fill: parent
            active: conditions.animate && conditions.fireworksTime >= 0
            sourceComponent: Fireworks {
                atlas: conditions.atlas
                bareAtlas: conditions.bareAtlas
                seasonalAtlas: conditions.seasonalAtlas
                coverage: conditions.seasonalCover
                bareGround: conditions.bareGround
                weights: Qt.vector4d(conditions.spring, conditions.summer, conditions.autumn, conditions.winter)
                leftLimb: conditions.leftLimb
                rightLimb: conditions.rightLimb
                mist: conditions.online ? conditions.fog : 0
                breeze: conditions.online ? conditions.wind : 0.55
            }
        }
        Loader {
            anchors.fill: parent
            active: conditions.holiday !== ""
            sourceComponent: Decoration {
                kind: conditions.holiday
                animate: root.configuration.Animate === true
            }
        }
    }
}
