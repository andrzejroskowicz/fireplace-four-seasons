// Day and time (DDhhmm UTC) of the equinoxes and solstices, in annual order.
// U.S. Naval Observatory, https://aa.usno.navy.mil/data/Earth_Seasons
var events = {
    2025: [200901, 210242, 221819, 211503],
    2026: [201446, 210824, 230005, 212050],
    2027: [202025, 211411, 230602, 220242],
    2028: [200217, 202002, 221145, 210819],
    2029: [200802, 210148, 221738, 211414],
    2030: [201352, 210731, 222327, 212009],
    2031: [201941, 211317, 230515, 220155],
    2032: [200122, 201909, 221111, 210756],
    2033: [200722, 210101, 221651, 211346],
    2034: [201317, 210644, 222239, 211934],
    2035: [201902, 211233, 230439, 220131],
    2036: [200103, 201832, 221023, 210713],
    2037: [200650, 210022, 221613, 211307],
    2038: [201240, 210609, 222202, 211902],
    2039: [201832, 211157, 230349, 220040],
    2040: [200011, 201746, 220945, 210633]
}
function active(ms, latitude) {
    var year = new Date(ms).getUTCFullYear()
    var row = events[year] || [200000,210000,220000,210000]
    var selected = 4
    for (var i=0; i<4; i++) {
        var day = Math.floor(row[i]/10000)
        var hour = Math.floor(row[i]/100)%100
        var cutoff = Date.UTC(year,2+3*i,day,hour,row[i]%100)
        if (ms < cutoff) break
        selected=i+1
    }
    return latitude < 0 ? (selected+1)%4+1 : selected
}

// Gregorian computus (Meeus/Jones/Butcher). Compare local calendar days
// using UTC midnight as a day number, independent of daylight saving time.
function easterSunday(year) {
    var a = year % 19
    var b = Math.floor(year / 100), c = year % 100
    var d = Math.floor(b / 4), e = b % 4
    var f = Math.floor((b + 8) / 25)
    var g = Math.floor((b - f + 1) / 3)
    var h = (19 * a + b - d - g + 15) % 30
    var i = Math.floor(c / 4), k = c % 4
    var l = (32 + 2 * e + 2 * i - h - k) % 7
    var m = Math.floor((a + 11 * h + 22 * l) / 451)
    var n = h + l - 7 * m + 114
    return Date.UTC(year, Math.floor(n / 31) - 1, n % 31 + 1)
}

function holiday(ms) {
    var date = new Date(ms)
    var year = date.getFullYear(), month = date.getMonth() + 1, day = date.getDate()
    if ((month === 10 && day >= 30) || (month === 11 && day === 1)) return "dynia"
    if (month === 12 && day >= 24 && day <= 26) return "choinka"
    if (month === 3 || month === 4) {
        var civilDate = Date.UTC(year, month - 1, day)
        if (Math.abs(civilDate - easterSunday(year)) <= 86400000) return "pisanki"
    }
    return ""
}

// Seconds on a continuous, local New Year's Eve timeline across both years.
function fireworksTime(ms) {
    var date = new Date(ms)
    var m = date.getMonth(), d = date.getDate(), h = date.getHours()
    var minutes = date.getMinutes()
    if (m === 11 && d === 31 && h === 23 && minutes >= 30)
        minutes -= 30
    else if (m === 0 && d === 1 && h === 0 && minutes < 30)
        minutes += 30
    else
        return -1
    return 60 * minutes + date.getSeconds() + date.getMilliseconds() / 1000
}
