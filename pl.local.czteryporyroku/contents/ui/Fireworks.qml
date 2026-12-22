import QtQuick
import "Seasons.js" as Seasons

Item {
    id: show
    objectName: "fireworks"
    required property var atlas
    required property var bareAtlas
    required property var seasonalAtlas
    required property real coverage
    required property real bareGround
    required property vector4d weights
    required property vector4d leftLimb
    required property vector4d rightLimb
    required property real mist
    required property real breeze

    property real seconds: Seasons.fireworksTime(Date.now())
    readonly property int cycle: Math.floor(seconds / 5)
    function random(n) {
        const a = Math.sin(n * 73.8367 + 16.312) * 43758.5453
        return a - Math.floor(a)
    }

    Timer {
        interval: 33
        running: show.visible
        repeat: true
        onTriggered: show.seconds = Seasons.fireworksTime(Date.now())
    }
    onVisibleChanged: if (visible) seconds = Seasons.fireworksTime(Date.now())

    // Each group owns two slots so its last sparks can overlap the next group.
    // The positions, palette and spacing stay consistent across screens and resume.
    Repeater {
        model: 6
        delegate: Loader {
            id: slot
            required property int index
            readonly property int part: Math.floor(index / 2)
            readonly property int group: show.cycle - ((show.cycle + index) % 2)
            readonly property int key: group * 17 + part * 6
            readonly property bool finale: Math.abs(group - 360) < 7
            readonly property bool launch: part === 0 || (part === 1 && (finale || show.random(group+11) < 0.39))
                                           || (part === 2 && finale)
            readonly property bool leftPane: group === 359 ? part === 1 : (part < 2 && ((group % 2 === 0) === (part === 1)))
            readonly property bool midnight: group === 359 && part > 0
            readonly property real delay: part === 0 ? 0.08 + 0.85 * show.random(key)
                                         : part === 1 ? 1.53 + 0.59 * show.random(key)
                                         : 3.03 + 0.35 * show.random(key)
            readonly property real start: midnight ? 1798.46 + .15 * part : 5 * group + delay
            readonly property real age: show.seconds - start
            active: launch && group >= 0 && start <= 3596.4 && age >= 0 && age < 3.65
            readonly property real radius: (leftPane ? 30 : 35) + show.random(key+3) * (leftPane ? 9 : 13)
            readonly property real cx: leftPane ? 330 + 50 * show.random(key+1)
                                              : 47 + 132 * show.random(key+1)
            readonly property real cy: leftPane ? 58 + 13 * show.random(key+2)
                                              : 40 + 22 * show.random(key+2)
            x: ((leftPane ? 64 : 1207) + cx - 64) * show.width / 1672
            y: (77 + cy - 64) * show.height / 941
            width: 128 * show.width / 1672
            height: 144 * show.height / 941
            sourceComponent: ShaderEffect {
                property var source: show.atlas
                property var snowless: show.bareAtlas
                property var seasonsSnow: show.seasonalAtlas
                property real snowAmount: show.coverage
                property real bareMix: show.bareGround
                property vector4d weights: show.weights
                property vector4d burst: Qt.vector4d(slot.age, slot.radius, show.random(slot.key+4), show.random(slot.key+5))
                property vector4d pane: Qt.vector4d(slot.cx, slot.cy, slot.leftPane ? 0 : 1, show.mist)
                property vector4d limb: slot.leftPane ? show.leftLimb : show.rightLimb
                property real wind: show.breeze
                fragmentShader: "fireworks.frag.qsb"
                onStatusChanged: if (status === ShaderEffect.Error) console.warn(log)
            }
        }
    }
}
