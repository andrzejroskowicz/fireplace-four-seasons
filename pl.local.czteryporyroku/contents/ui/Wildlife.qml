import QtQuick
import "Visits.js" as Visits

Item {
    id: wildlife
    objectName: "wildlife"
    required property bool running
    required property var location
    required property int season
    required property real snow
    property double clock: Date.now()
    readonly property int index: Visits.localDay(clock,location.lon)
    readonly property var events: running ? Visits.list(index,location) : []
    readonly property var moment: Visits.scene(events,clock,season,snow)
    readonly property vector4d pose: Qt.vector4d(moment.actor[0],moment.actor[1],moment.actor[2],moment.actor[3])
    readonly property vector3d tracks: Qt.vector3d(moment.trail[0],moment.trail[1],moment.trail[2])
    readonly property bool present: moment.kind!==0 || tracks.z>0
    readonly property bool owlPresent: moment.kind===4 && pose.x>=112
    onRunningChanged: if(running) clock=Date.now()
    Timer {
        objectName: "visitTimer"
        running: wildlife.running
        interval: wildlife.moment.delay
        repeat: true
        onTriggered: wildlife.clock=Date.now()
    }
}
