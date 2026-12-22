import QtQuick

Item {
    id: ornament
    objectName: "decoration"
    required property string kind
    required property bool animate
    readonly property bool tree: kind === "choinka"
    readonly property bool lantern: kind === "dynia"
    readonly property real artWidth: tree ? 410 : lantern ? 148 : 178
    readonly property real artHeight: tree ? 615 : lantern ? 148 : 89
    readonly property real center: tree ? 192 : lantern ? 1125 : 570
    readonly property real footY: tree ? 703 : 630
    property real seconds: 0

    Timer {
        interval: 80
        running: ornament.visible && ornament.animate && (ornament.tree || ornament.lantern)
        repeat: true
        onTriggered: ornament.seconds = (Date.now() % 60000) / 1000
    }

    Image {
        id: art
        source: ornament.kind === "" ? "" : "../media/" + ornament.kind + ".png"
        visible: false
        mipmap: true
        smooth: true
        cache: false
    }

    ShaderEffect {
        id: decor
        readonly property real margin: 38
        readonly property real leftEdge: ornament.center - ornament.artWidth / 2 - margin
        readonly property real topEdge: ornament.footY - ornament.artHeight - margin
        x: leftEdge * parent.width / 1672
        y: topEdge * parent.height / 941
        width: (ornament.artWidth + 2 * margin) * parent.width / 1672
        height: (ornament.artHeight + 2 * margin) * parent.height / 941
        property var source: art
        property vector4d geometry: Qt.vector4d(leftEdge, topEdge, ornament.artWidth, ornament.artHeight)
        property vector4d params: Qt.vector4d(ornament.seconds, ornament.tree ? 1 : ornament.lantern ? 2 : 3, margin, 0)
        visible: art.status === Image.Ready && status !== ShaderEffect.Error
        fragmentShader: "decoration.frag.qsb"
        onStatusChanged: if (status === ShaderEffect.Error) console.warn(log)
    }
}
