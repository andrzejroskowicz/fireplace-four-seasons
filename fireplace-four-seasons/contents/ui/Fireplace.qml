import QtQuick
import QtMultimedia

Item {
    id: cabin
    property bool soundEnabled: false
    property real volumeLevel: 0.55
    property bool ready: false
    readonly property bool hasFrame: movie.hasVideo && movie.position > 0
    property bool unlit: false
    property bool original: false

    VideoOutput {
        id: video
        anchors.fill: parent
        fillMode: VideoOutput.Stretch
    }

    AudioOutput {
        id: fireplace
        volume: Math.max(0, Math.min(1, cabin.volumeLevel))
        muted: !cabin.soundEnabled || !cabin.visible
    }

    MediaPlayer {
        id: movie
        objectName: "movie"
        source: Qt.resolvedUrl(cabin.unlit ? "../media/lato.webm" :
                               cabin.original ? "../media/standard.webm" : "../media/zima.webm")
        loops: MediaPlayer.Infinite
        videoOutput: video
        audioOutput: cabin.soundEnabled ? fireplace : null
        onErrorOccurred: (error, message) => console.warn("Zimowa chatka", message)
    }

    function updatePlayback() {
        if (!ready) return
        if (visible) movie.play()
        else movie.pause()
    }

    Component.onCompleted: {
        ready = true
        updatePlayback()
    }
    onVisibleChanged: updatePlayback()
}
