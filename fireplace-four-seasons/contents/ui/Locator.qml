import QtPositioning

PositionSource {
    property var result: null
    function request(done) {
        if (!valid) { done(null,null); return }
        result = done
        update(12000)
    }
    onPositionChanged: {
        if (!result || !position.latitudeValid || !position.longitudeValid) return
        const send = result
        result = null
        send(position.coordinate.latitude,position.coordinate.longitude)
    }
    onSourceErrorChanged: {
        if (!result || sourceError===PositionSource.NoError) return
        const send = result
        result = null
        send(null,null)
    }
}
