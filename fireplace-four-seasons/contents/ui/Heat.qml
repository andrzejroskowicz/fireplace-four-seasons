import QtQuick

ShaderEffect {
    id: heat
    objectName: "heat"
    property bool motionEnabled: true
    property real power: 0
    property real wood: 0
    property real seconds: 0
    Behavior on power { enabled: heat.motionEnabled; NumberAnimation { duration: 4500; easing.type: Easing.InOutSine } }
    Behavior on wood { enabled: heat.motionEnabled; NumberAnimation { duration: 4200; easing.type: Easing.InOutSine } }
    visible: power>.0001 || wood>.0001
    Timer {
        property double tick: 0
        interval: 33
        running: heat.visible && heat.motionEnabled
        repeat: true
        onRunningChanged: tick=Date.now()
        onTriggered: {
            const now=Date.now()
            heat.seconds+=Math.max(0,Math.min(.12,(now-tick)*.001))
            tick=now
        }
    }
    fragmentShader: "heat.frag.qsb"
    onStatusChanged: if(status===ShaderEffect.Error)console.warn(log)
}
