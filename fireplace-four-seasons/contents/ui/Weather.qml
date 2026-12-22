import QtQuick
import "Sky.js" as Sky
import "Branches.js" as Branches
import "Seasons.js" as Seasons

Item {
    id: view
    property int mode: -1
    property int choice: 0
    property double seasonTime: Date.now()
    readonly property string holiday: Seasons.holiday(seasonTime)
    readonly property real fireworksTime: Seasons.fireworksTime(seasonTime)
    readonly property alias atlas: valley
    readonly property alias bareAtlas: bare
    property var reading: null
    readonly property real depthCm: Sky.groundDepth(reading)
    property real bareGround: online && depthCm === 0 ? 1 : 0
    Behavior on bareGround { enabled: view.ready && view.animate; NumberAnimation { duration: 3000; easing.type: Easing.InOutSine } }
    readonly property alias seasonalAtlas: freshSnow
    property real seasonalCover: Sky.seasonalCoverage(online, depthCm)
    Behavior on seasonalCover { enabled: view.ready && view.animate; NumberAnimation { duration: 3000; easing.type: Easing.InOutSine } }
    readonly property bool followsClock: mode===0 || mode===3
    readonly property var moon: Sky.moonPosition(seasonTime,location || {lat:51.11,lon:17.04})
    readonly property real moonAngle: moon.phase
    readonly property var sunPosition: Sky.sunPosition(seasonTime,location || {lat:51.11,lon:17.04})
    readonly property bool nearHorizon: followsClock && (Math.abs(moon.altitude)<3 ||
        (sunPosition.altitude>-.3 && sunPosition.lift<130 &&
         (sunPosition.x<510 || sunPosition.x>1180)))
    readonly property real orientation: location && location.lat < 0 ? -1 : 1
    readonly property int season: choice >= 1 && choice <= 4 ? choice :
        Seasons.active(seasonTime, location ? location.lat : 51.11)
    property real spring: season === 1 ? 1 : 0
    property real summer: season === 2 ? 1 : 0
    property real autumn: season === 3 ? 1 : 0
    readonly property real winter: Math.max(0, 1-spring-summer-autumn)
    Behavior on spring { enabled: view.ready; NumberAnimation { duration: 2300; easing.type: Easing.InOutSine } }
    Behavior on summer { enabled: view.ready; NumberAnimation { duration: 2300; easing.type: Easing.InOutSine } }
    Behavior on autumn { enabled: view.ready; NumberAnimation { duration: 2300; easing.type: Easing.InOutSine } }
    function usesWeather(selectedMode) { return selectedMode === 0 || selectedMode === 7 }
    readonly property bool online: usesWeather(mode)
    property string coordinates: "51.11, 17.04"
    property bool animate: true
    property bool wildlifeEnabled: true
    readonly property bool owlPresent: guests.owlPresent
    readonly property bool guestsPresent: guests.present
    Wildlife {
        id: guests
        running: view.wildlifeEnabled && view.animate && view.fireworksTime<0
        location: view.location || {lat:51.11,lon:17.04}
        season: view.season
        snow: view.snowLoad
    }
    Image {
        id: creatures
        visible: false
        source: guests.moment.kind!==0 ? "../media/zwierzeta.png" : ""
        cache: false
        mipmap: false
    }
    readonly property var location: Sky.site(coordinates)
    property bool ready: false
    property var http: null
    property double lastRequest: 0
    property double lastGood: 0
    property double lastCheck: 0
    property double nextAttempt: 0
    property int failures: 0
    readonly property bool canFetch: ready && online && !!location
    property string state: "start"
    property var target: Sky.preset(0)
    property var light: [0, 0, 1, 0]
    property double demoStart: 0
    property real phase: 0
    property real translation: 0
    property real drift: 0
    property double tick: 0
    property int fadeMs: 0

    // All effects use the same local observation that drives the barometer.
    readonly property bool storm: online && !!reading &&
        (reading.weather_code===95 || reading.weather_code===96 || reading.weather_code===99)
    property real frost: online && reading && Sky.valid(reading.temperature_2m)
        ? Sky.smooth(3,13,-reading.temperature_2m) : 0
    Behavior on frost { enabled: view.animate && view.ready; NumberAnimation { duration: 14000; easing.type: Easing.InOutSine } }
    property real gusts: online && reading && Sky.valid(reading.wind_speed_10m)
        ? Sky.smooth(3,12,reading.wind_speed_10m) : 0
    Behavior on gusts { enabled: view.animate && view.ready; NumberAnimation { duration: 6000 } }
    readonly property real breeze: online ? wind + gusts * (.66*Math.sin(phase*1.1) +
        .34*Math.sin(phase*2.52) + wind*.21*Math.sin(phase*.47)) : wind

    property double rainbowUntil: 0
    property real rainbow: online && rainbowUntil>seasonTime && reading ? 1 : 0
    Behavior on rainbow { enabled: view.animate && view.ready; NumberAnimation { duration: 9500 } }
    function applyReport(data, result) {
        const now = Date.now()
        const previous = reading
        const afterShower = previous && target[3]>.02 && Sky.valid(previous.time) &&
            Sky.valid(data.time) && data.time>previous.time && data.time-previous.time<=3600
        const sunny = result[0]<.46 && result[1]<.2 && result[2]===0 && result[3]===0
        if (!sunny) rainbowUntil = 0
        else if (afterShower && location && Sky.sun(now,location)[0]>.55)
            rainbowUntil = now+300000
        reading = data
        target = result
    }

    // Magnitude matters even for wind normal to the window.
    readonly property real treeWind: online && animate && reading && Sky.valid(reading.wind_speed_10m)
        ? Math.max(0,reading.wind_speed_10m) : 0
    readonly property real treeDirection: online && reading && Sky.valid(reading.wind_direction_10m)
        ? reading.wind_direction_10m*Math.PI/180 : 1.5*Math.PI
    readonly property real snowLoad: winter*(1-bareGround)+(1-winter)*seasonalCover
    readonly property vector4d still: Qt.vector4d(0,0,0,0)
    property vector4d leftLimb: still
    property vector4d rightLimb: still
    property var leftState: Branches.limb()
    property var rightState: Branches.limb()
    readonly property bool movingTrees: treeWind>.15 || leftLimb.length()>0 || rightLimb.length()>0
    function restTrees() {
        leftState=Branches.limb()
        rightState=Branches.limb()
        leftLimb=still
        rightLimb=still
    }
    onAnimateChanged: if (!animate) restTrees()
    onOnlineChanged: if (!online) restTrees()
    function advanceTrees(dt) {
        if (!movingTrees || !animate || !online) return
        leftLimb=Branches.step(leftState,0,dt,phase,treeWind,treeDirection,snowLoad,breeze)
        rightLimb=Branches.step(rightState,1,dt,phase,treeWind,treeDirection,snowLoad,breeze)
    }


    property real strike: 1275
    property real pulse: 0
    readonly property bool lightningEnabled: storm && animate && visible
    readonly property real flash: lightningEnabled ? pulse : 0
    function lightning() {
        if (!lightningEnabled || bolt.running) return
        strike = Math.random()<.5 ? 325+112*Math.random() : 1240+101*Math.random()
        bolt.start()
    }
    Timer {
        id: thunder
        running: view.lightningEnabled
        repeat: true
        interval: 60000 + Math.floor(Math.random()*84000)
        onTriggered: {
            view.lightning()
            interval = 60000 + Math.floor(Math.random()*84000)
        }
    }
    onLightningEnabledChanged: if (!lightningEnabled) { bolt.stop(); pulse = 0 }
    SequentialAnimation {
        id: bolt
        NumberAnimation { target: view; property: "pulse"; from: 0; to: 1; duration: 165; easing.type: Easing.OutSine }
        NumberAnimation { target: view; property: "pulse"; to: 0; duration: 890; easing.type: Easing.OutQuad }
    }


    property real daylight: light[0]
    property real sunset: light[1]
    property real night: light[2]
    property real coverage: target[0]
    property real fog: target[1]
    property real snow: target[2]
    property real rain: target[3]
    property real wind: target[4]
    Behavior on daylight { NumberAnimation { duration: view.mode===1 ? 130 : view.fadeMs } }
    Behavior on sunset { NumberAnimation { duration: view.mode===1 ? 130 : view.fadeMs } }
    Behavior on night { NumberAnimation { duration: view.mode===1 ? 130 : view.fadeMs } }
    Behavior on coverage { NumberAnimation { duration: view.mode===1 ? 130 : view.fadeMs } }
    Behavior on fog { NumberAnimation { duration: view.mode===1 ? 130 : view.fadeMs } }
    Behavior on snow { NumberAnimation { duration: view.mode===1 ? 130 : view.fadeMs } }
    Behavior on rain { NumberAnimation { duration: view.mode===1 ? 130 : view.fadeMs } }
    Behavior on wind { NumberAnimation { duration: view.mode===1 ? 130 : view.fadeMs } }

    function cancel() {
        watchdog.stop()
        const previous = http
        http = null
        if (previous) {
            previous.onreadystatechange = function() {}
            previous.abort()
        }
    }
    function expireReading(now) {
        if (reading && (!lastGood || Math.abs(now-lastGood)>7200000)) {
            lastGood = 0
            reading = null
            target = Sky.preset(0)
        }
    }
    function failed() {
        cancel()
        const now = Date.now()
        state = "offline"
        expireReading(now)
        const delays = [5, 15, 30, 60, 120, 300]
        nextAttempt = now + 1000 * delays[failures]
        failures = Math.min(failures+1, delays.length-1)
    }
    function checkWeather(resumed) {
        if (!canFetch || !visible || restart.running) return
        const now = Date.now()
        const gap = now-lastCheck
        lastCheck = now
        expireReading(now)
        // QML timers can pause during sleep. Compare wall time even when
        // the HTTP watchdog hasn't had a chance to fire.
        const age = now-lastRequest
        const stale = age < 0 || age >= watchdog.interval
        const returning = resumed || gap > 20000 || gap < 0
        if (http) {
            if (!stale) return
            if (!returning) { failed(); return }
            cancel()
        }
        // Resume, unlock and becoming visible can arrive in any order.
        if (returning && (stale || failures > 0)) {
            failures = 0
            // A recent failure during a long outage may have scheduled a
            // five-minute wait. Shorten it even if we just tried to connect.
            nextAttempt = stale ? 0 : Math.min(nextAttempt, now+5000)
        }
        if (now >= nextAttempt) request()
    }
    function request() {
        if (http || !canFetch) return
        const req = new XMLHttpRequest()
        lastRequest = Date.now()
        http = req
        if (!reading) state = "waiting"
        req.onreadystatechange = function() {
            if (req.readyState!==XMLHttpRequest.DONE || view.http!==req) return
            view.http = null
            watchdog.stop()
            try {
                if (req.status!==200) { view.failed(); return }
                const data = JSON.parse(req.responseText).current
                const result = Sky.conditions(data)
                if (!result || !Sky.valid(data.time) || Math.abs(Date.now()-data.time*1000)>7200000) {
                    view.failed()
                    return
                }
                view.fadeMs = view.lastGood ? 20000 : 3500
                view.lastGood = Date.now()
                view.failures = 0
                view.nextAttempt = view.lastGood + 1800000
                view.state = "live"
                view.applyReport(data, result)
            } catch (e) { view.failed() }
        }
        try {
            req.open("GET",Sky.endpoint(location))
            watchdog.restart()
            req.send()
        } catch(e) { failed() }
    }
    function refresh(){
        const now = Date.now()
        seasonTime = now
        if (mode===1) {
            const scene = Sky.demo(Math.max(0,now-demoStart)/1000)
            light = scene.light
            target = scene.weather
            return
        }
        light = (mode===7 || mode===8) ? [0,0,0,0] : sunPosition.light
        checkWeather(false)
    }
    function reset(){
        if (!ready) return
        cancel()
        lastRequest=0
        lastCheck=0
        nextAttempt=0
        failures=0
        lastGood=0
        reading=null
        state = !online ? "local" : (location ? "start":"invalid")
        fadeMs = 0
        demoStart=Date.now()
        target=Sky.preset(mode)
        refresh()
        fadeMs = 16000
    }
    Component.onCompleted: { ready=true; reset() }
    Component.onDestruction: cancel()
    onModeChanged: if (ready) {
        // Changing daylight alone keeps the same location and forecast.
        if (usesWeather(mode) && (reading || http)) {
            refresh()
        } else {
            cancel()
            reading = null
            lastGood = 0
            restart.restart()
        }
    }
    onReadingChanged: if (!reading) rainbowUntil = 0
    onCoordinatesChanged: if(ready) { cancel(); reading=null; lastGood=0; restart.restart() }
    function resumeWeather() {
        checkWeather(true)
    }
    onVisibleChanged: if (ready && visible) {
        resumeWeather()
        refresh()
    }
    Loader {
        active: view.canFetch
        source: "ResumeSignals.qml"
        onLoaded: item.resumed.connect(view.resumeWeather)
    }
    Timer {
        // Independent of the animations and the sun/moon update interval.
        running: view.canFetch && view.visible
        interval: 5000
        repeat: true
        onTriggered: view.checkWeather(false)
    }
    Timer { id: restart; interval: 450; onTriggered: view.reset() }
    Timer { id: watchdog; interval: 15000; onTriggered: if (view.http) view.failed() }
    Timer {
        // Keep the 30 s cadence but wake on the minute at show boundaries.
        interval: view.mode===1 ? 120 : Math.min(view.nearHorizon ? 1000 : 30000, 60000 - view.seasonTime % 60000)
        running: view.ready
        repeat: true
        onTriggered: {
            if (view.visible) view.refresh()
            else view.seasonTime = Date.now() // Decorations also work in classic mode.
        }
    }
    Timer {
        running: view.visible && view.mode!==-1 && (view.animate || view.mode===1)
        repeat: true
        interval: view.rain>0.001 || view.snow>0.001 || view.winter<.999 || view.gusts>.02 || view.movingTrees ? 33 : 250
        onRunningChanged: view.tick=Date.now()
        onTriggered: {
            const now=Date.now()
            const dt=Math.max(0,Math.min(.31,(now-view.tick)/1000))
            view.tick=now
            view.phase+=dt
            view.advanceTrees(dt)
            view.translation+=dt*(view.breeze+.23*Math.sin(view.phase*.58))
            view.drift+=dt*(.31+view.breeze)
        }
    }
    Image {
        id: woods
        visible: false
        source: "../media/las.png"
        cache: true
    }
    Image {
        id: valley
        visible: false
        source: "../media/sezony.png"
        cache: true
        mipmap: true
    }
    Image {
        id: bare
        visible: false
        source: "../media/bez-sniegu.png"
        mipmap: true
    }
    Image {
        id: freshSnow
        visible: false
        // Share the GPU texture between the landscape and the fireworks.
        source: "../media/zasniezone.png"
        mipmap: true
    }
    Repeater {
        model: 2
        delegate: ShaderEffect {
            required property int index
            property var source: woods
            property var fauna: guests.moment.kind!==0 ? creatures : woods
            property vector4d animal: guests.pose
            property vector4d trail: Qt.vector4d(guests.tracks.x,guests.tracks.y,guests.tracks.z,view.mode===-1?1:0)
            property var landscapes: valley
            property var snowless: bare
            property var seasonsSnow: freshSnow
            property vector4d track: Qt.vector4d(view.moon.x,view.moon.y,
                view.followsClock ? view.moon.altitude : -1,view.seasonalCover)
            property vector4d lunar: Qt.vector4d(view.orientation * Math.sin(view.moonAngle), -Math.cos(view.moonAngle),
                                              view.bareGround, indoors ? 1 : 0)
            property vector4d weights: Qt.vector4d(view.spring,view.summer,view.autumn,view.winter)
            property vector4d bounds: index===0 ? Qt.vector4d(64,77,419,421) : Qt.vector4d(1207,77,417,421)
            readonly property bool indoors: view.mode===3 || view.mode===8
            property vector4d weather: indoors
                ? Qt.vector4d(.12+.26*view.winter,0,.78*view.winter,0)
                : Qt.vector4d(view.coverage,view.fog,view.snow,view.rain)
            property vector4d sunTrack: Qt.vector4d(view.sunPosition.x,view.sunPosition.lift,
                                                   view.sunPosition.altitude,view.followsClock ? 1 : 0)
            property vector4d solar: Qt.vector4d(view.daylight,view.sunset,view.night,view.light[3])
            property vector4d limb: index===0 ? view.leftLimb : view.rightLimb
            property vector4d motion: Qt.vector4d(view.phase,view.translation,view.breeze,view.drift)
            property vector4d effects: Qt.vector4d(view.frost,view.flash,view.strike,view.rainbow)
            x: view.width*bounds.x/1672
            y: view.height*bounds.y/941
            width: view.width*bounds.z/1672
            height: view.height*bounds.w/941
            fragmentShader: "woods.frag.qsb"
            visible: woods.status===Image.Ready && valley.status===Image.Ready && status!==ShaderEffect.Error
            onStatusChanged: if(status===ShaderEffect.Error) console.warn(log)
        }
    }
}
