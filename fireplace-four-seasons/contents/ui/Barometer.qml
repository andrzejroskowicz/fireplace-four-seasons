import QtQuick
import "I18n.js" as I18n
import "Sky.js" as Sky

Item {
    id: dial
    readonly property var labels: I18n.strings(Qt.uiLanguage, Qt.locale().uiLanguages)
    objectName: "barometer"
    required property var reading
    required property string statusText
    required property bool animate
    readonly property bool pressureValid: !!reading && Sky.valid(reading.pressure_msl) && reading.pressure_msl > 0
    readonly property bool tempValid: !!reading && Sky.valid(reading.temperature_2m)
    readonly property real pressure: pressureValid ? reading.pressure_msl : 1010
    readonly property string condition: !reading
        ? (statusText === "invalid" ? labels.location : statusText === "offline" ? labels.noData : labels.reading)
        : Sky.weatherLabel(reading.weather_code, labels)
    readonly property string temperature: tempValid ?
        reading.temperature_2m.toFixed(1).replace(".",labels.decimal).replace("-","−") + " °C" : "— °C"
    readonly property string pressureText: pressureValid ? Math.round(pressure) + " hPa" : "— hPa"
    readonly property color ink: "#301d11"
    Accessible.name: pressureText + ", " + temperature + ", " + condition

    Item {
        width: 1000
        height: 1000
        scale: dial.width / 1000
        transformOrigin: Item.TopLeft

        // Contact shadow cast by the turned wood and brass case.
        Canvas {
            x: -88; y: -64; width: 1200; height: 1200
            onPaint: {
                var ctx = getContext("2d")
                var g=ctx.createRadialGradient(600,600,451,600,600,589)
                g.addColorStop(0,"#df080301")
                g.addColorStop(.38,"#93080301")
                g.addColorStop(1,"#00080301")
                ctx.fillStyle=g
                ctx.fillRect(0,0,width,height)
            }
        }
        Image {
            anchors.fill: parent
            source: "../media/barometr.png"
            mipmap: true
            smooth: true
        }
        Canvas {
            id: markings
            anchors.fill: parent
            onPaint: {
                var ctx=getContext("2d")
                ctx.save()
                ctx.translate(495,502)
                var paper=ctx.createRadialGradient(-45,-65,65,0,0,397)
                paper.addColorStop(0,"#12d0984d")
                paper.addColorStop(.82,"#27b56b28")
                paper.addColorStop(1,"#9469310c")
                ctx.fillStyle=paper
                ctx.beginPath()
                ctx.arc(0,0,397,0,2*Math.PI)
                ctx.fill()
                function line(x1,y1,x2,y2,w,c) {
                    ctx.lineWidth=w
                    ctx.strokeStyle=c
                    ctx.beginPath()
                    ctx.moveTo(x1,y1)
                    ctx.lineTo(x2,y2)
                    ctx.stroke()
                }
                function arc(x,y,r,start,end,w,c){
                    ctx.strokeStyle=c; ctx.lineWidth=w; ctx.beginPath()
                    ctx.arc(x,y,r,start,end); ctx.stroke()
                }
                var brass="#8c5420", black="#2b1d11", red="#8f3019"
                arc(0,0,376,0,2*Math.PI,3,brass)
                arc(0,0,366,-3.39,.25,3,black)
                for(var i=0;i<=100;i++) {
                    var theta=(i-50)*2.08*Math.PI/180
                    var c=i===50?red:black
                    var len=i%10===0?47:i%5===0?34:18
                    var w=i%10===0?7:i%5===0?5:3
                    ctx.save()
                    ctx.rotate(theta)
                    line(0,-365,0,-365+len,w,c)
                    ctx.restore()
                }
                // Traditional wet and fair ends of the pressure scale.
                arc(176,-82,28,0,Math.PI*2,7,brass)
                for(var n=0;n<12;n++){
                    var a=n*Math.PI/6
                    line(176+39*Math.cos(a),-82+39*Math.sin(a),176+55*Math.cos(a),-82+55*Math.sin(a),6,brass)
                }
                ctx.beginPath()
                ctx.moveTo(-221,-71)
                ctx.bezierCurveTo(-239,-86,-224,-112,-203,-107)
                ctx.bezierCurveTo(-194,-146,-143,-133,-147,-106)
                ctx.bezierCurveTo(-118,-107,-112,-71,-140,-71)
                ctx.closePath()
                ctx.lineWidth=7;ctx.strokeStyle=brass;ctx.stroke()
                for(var j=0;j<4;j++)line(-207+j*21,-58,-214+j*21,-39,6,brass)
                line(-253,90,-185,90,3,brass)
                line(185,90,253,90,3,brass)
                line(-187,218,187,218,2,brass)
                ctx.restore()
            }
        }
        Repeater {
            model: 6
            delegate: Text {
                required property int index
                readonly property real angle: (index-2.5)*41.6
                x: 495+274*Math.sin(angle*Math.PI/180)-width/2
                y: 502-274*Math.cos(angle*Math.PI/180)-height/2
                color: dial.ink
                text: 960+20*index
                rotation: angle
                font.family: "DejaVu Serif"
                font.pixelSize: 41
                font.bold: true
            }
        }
        Text {
            x: 495-width/2; y: 333-height/2
            color: "#754421"
            text: "hPa"
            font.family: "DejaVu Serif"
            font.italic: true
            font.pixelSize: 49
        }
        Text {
            x: 495-width/2; y: 594-height/2
            color: dial.ink
            text: dial.pressureText
            font.family: "DejaVu Serif"
            font.pixelSize: 64
            font.bold: true
        }
        Text {
            x: 495-width/2; y: 676-height/2
            color: "#72250f"
            text: dial.temperature
            font.family: "DejaVu Serif"
            font.pixelSize: 70
            font.bold: true
        }
        Text {
            x: 495-width/2; y: 764-height/2
            text: dial.condition
            color: dial.ink
            font.family: "DejaVu Serif"
            font.pixelSize: text.length>12 ? 37 : text.length>9 ? 45 : 51
            font.bold: true
        }
        Text {
            x: 495-width/2; y: 818-height/2
            visible: dial.statusText==="offline" && !!dial.reading
            text: "OFFLINE"
            font.pixelSize: 31
            color: "#932c0a"
            font.bold: true
        }
        Item {
            id: needle
            objectName: "needle"
            x: 495; y: 502
            visible: dial.pressureValid
            rotation: Math.max(-104,Math.min(104,(dial.pressure-1010)*2.08))
            Behavior on rotation { enabled: dial.animate; NumberAnimation { duration: 1450; easing.type: Easing.InOutSine } }
            Canvas {
                x: -48; y: -378; width: 96; height: 430
                onPaint: {
                    var ctx=getContext("2d")
                    ctx.translate(48,378)
                    function needle(c){
                        ctx.fillStyle=c
                        ctx.beginPath()
                        ctx.moveTo(0,-362);ctx.lineTo(13,-283);ctx.lineTo(6,-285)
                        ctx.lineTo(10,30);ctx.lineTo(-10,30)
                        ctx.lineTo(-6,-285);ctx.lineTo(-13,-283);ctx.closePath()
                        ctx.fill()
                    }
                    ctx.save();ctx.translate(6,7);needle("#6c492511");ctx.restore()
                    needle("#211912")
                    ctx.fillStyle="#a44318"
                    ctx.beginPath();ctx.moveTo(0,-360);ctx.lineTo(10,-288)
                    ctx.lineTo(-10,-288);ctx.closePath();ctx.fill()
                }
            }
        }
        Rectangle {
            x: 469; y: 476; width: 52; height: 52; radius: 26
            border.color: "#3d2810"; border.width: 6
            gradient: Gradient {
                GradientStop { position: 0; color: "#fff3bd" }
                GradientStop { position: .5; color: "#be8432" }
                GradientStop { position: 1; color: "#603313" }
            }
        }
    }
}
