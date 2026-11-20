/* Kittens Game 1.6.1: event-aware resource ETA, without changing game logic.
 * Uses the original resource details renderer, labels and duration formatter.
 * Rare-event waiting times are estimates, not scheduled/guaranteed events.
 */
(function (global) {
  'use strict';
  var daySecondsFallback = 2, MAX_SECONDS = 1e11;

  function num(v) { v = Number(v); return isFinite(v) ? v : 0; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function researched(manager, name) {
    try { return !!(manager.get ? manager.get(name) : manager.getPerk(name)).researched; }
    catch (e) { return false; }
  }
  function effect(g, name) { try { return num(g.getEffect(name)); } catch (e) { return 0; } }
  function probability(p) { return clamp(num(p), 0, 1); }
  function add(list, key, p, award, gate) {
    p = probability(p); award = num(award);
    if (p > 0 && award > 0) list.push({key:key, p:p, award:award, gate:gate || null});
  }

  /* A named list of random calendar events. Every entry refers to the
   * corresponding onNewDay/fastForward reward formula in js/calendar.js.
   * Manual Observe is not assumed; the estimate uses auto-observation odds.
   */
  function sources(g, resource, offline) {
    var c = g.calendar, name = resource.name, out = [];
    if (!c || !g.science || !g.workshop || !g.prestige || !g.challenges) return out;
    var chrono = researched(g.prestige, 'chronomancy');
    var astro = researched(g.prestige, 'astromancy');
    var celestial = researched(g.workshop, 'celestialMechanics');
    var iw = !!g.ironWill, mining = researched(g.science, 'mining');
    var chanceRatio = (chrono ? 1.1 : 1) * (1 + effect(g, 'timeRatio') * 0.25);
    var unicornRatio = (researched(g.prestige, 'unicornmancy') ? 1.1 : 1)
                      * (1 + effect(g, 'timeRatio') * 0.25);
    var scienceRatio = Math.max(0, 1 + effect(g, 'scienceRatio'));
    var obsUnlocked = c.getAreAstroEventsUnlocked() && !g.challenges.isActive('blackSky');
    var observed = obsUnlocked ? probability((0.0025 + effect(g, 'starEventChance'))
                    * chanceRatio * (astro ? 2 : 1))
                    * probability(c.getAstroEventAutoChance()) : 0;
    var meteorChance = mining ? probability((10 * chanceRatio + (iw ? 40 : 0)) / 10000) : 0;
    var meteorBonus = effect(g, 'academyMeteorBonus');
    var meteorMinerals = (50 + 25 * effect(g, 'mineralsRatio'));
    if (iw) meteorMinerals *= 1.1 * (1 + effect(g, 'mineralsPolicyRatio') / 3);
    meteorMinerals *= 1 + meteorBonus;
    var eventScience = 25 * (celestial ? (iw ? 1.6 : 1.2) : 1) * scienceRatio;
    var meteorScience = celestial ? 15 * scienceRatio * (offline ? 1 : 1 + meteorBonus) : 0;

    if (name === 'science') {
      add(out, 'astronomy', observed, eventScience);
      add(out, 'meteor', meteorChance, meteorScience);
    }
    if (name === 'starchart' && researched(g.science, 'astronomy')) {
      // Beyond 100% event chance, game may award multiple charts per observation.
      var baseChance = (0.0025 + effect(g, 'starEventChance')) * chanceRatio * (astro ? 2 : 1);
      add(out, 'astronomy', observed, Math.max(1, baseChance));
    }
    if (name === 'minerals') add(out, 'meteor', meteorChance, meteorMinerals);
    if (name === 'iron' && researched(g.workshop, 'prospecting')) {
      add(out, 'meteor', meteorChance, 5 * (offline ? 1 + meteorBonus : 1));
    }

    if (name === 'unicorns') {
      var canFind = iw ? researched(g.science, 'archery')
                    : g.challenges.isActive('pacifism') && researched(g.science, 'animal');
      if (canFind) add(out, 'wildUnicorn', 17 * unicornRatio / 100000, 1,
                       function(value){ return value < 2; });
      add(out, 'rift', effect(g, 'riftChance') * unicornRatio,
          500 * (offline ? 1 : 1 + effect(g, 'unicornsRatioReligion') * 0.1));
    }
    if (name === 'alicorn') {
      add(out, 'alicornArrival',
          effect(g, 'alicornChance') *
            (1 + (typeof g.getLimitedDR === 'function'
                  ? num(g.getLimitedDR(effect(g, 'alicornPerTickRatio'), 1.2)) : 0)), 1);
    }
    if (name === 'ivory') {
      var meanIvory = 250 + (offline ? 749.5 : 749.5) *
                      (1 + effect(g, 'ivoryMeteorRatio'));
      add(out, 'ivoryMeteor', effect(g, 'ivoryMeteorChance') * unicornRatio, meanIvory);
    }
    if (name === 'zebras' && iw && researched(g.science, 'archery')) {
      // First zebra is automatic on next day, subsequent arrivals are random.
      var brew = researched(g.workshop.getZebraUpgrade ? {
        get:function(n){ return g.workshop.getZebraUpgrade(n); }
      } : g.workshop, 'darkBrew');
      var modifier = brew && c.festivalDays ? 2 + effect(g, 'festivalArrivalRatio') : 1;
      add(out, 'firstZebra', 1, 1, function(v){ return v < 1; });
      add(out, 'zebraArrival', modifier * 500 / 100000, 1, function(v){ return v >= 1; });
    }
    return out;
  }

  function passiveRate(g, res) {
    var ticks = num(g.getTicksPerSecondUI ? g.getTicksPerSecondUI() : g.ticksPerSecond);
    if (res.calculatePerDay) {
      return num(g.getResourcePerDay(res.name)) * ticks / num(g.calendar.ticksPerDay || 10);
    }
    if (res.calculateOnYear) {
      return num(g.getResourceOnYearProduction(res.name)) * ticks
        / (num(g.calendar.ticksPerDay || 10) * num(g.calendar.daysPerSeason || 100)
           * num(g.calendar.seasonsPerYear || 4));
    }
    return num(g.getResourcePerTick(res.name, true)) * ticks;
  }

  function hash(str) {
    var v = 2166136261;
    for (var i = 0; i < str.length; i++) v = Math.imul(v ^ str.charCodeAt(i), 16777619);
    return v >>> 0;
  }
  function randomGenerator(seed) {
    return function() {
      seed += 0x6D2B79F5;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function activeRates(events, value, daySeconds) {
    var list = [], total = 0;
    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      if (!ev.gate || ev.gate(value)) {
        var rate = ev.p / daySeconds;
        if (rate > 0) { list.push({ev:ev, rate:rate}); total += rate; }
      }
    }
    return {list:list, total:total};
  }

  /* Deterministic Monte Carlo of first-passage times. Event gaps are random
   * (exponential approximation to daily Bernoulli; very close for rare events).
   * A stable seed keeps the tooltip steady across UI refreshes. On large
   * accumulation targets use the long-run expected drift approximation.
   */
  function firstPassage(value, target, continuous, events, daySeconds, resourceName) {
    var up = target > value, diff = Math.abs(target - value);
    if (!diff) return 0;
    var initial = activeRates(events, value, daySeconds);
    var gainRate = 0, weightedJump = 0;
    for (var j = 0; j < initial.list.length; j++) {
      var e = initial.list[j];
      gainRate += e.rate * e.ev.award;
      weightedJump += e.rate * e.ev.award * e.ev.award;
    }
    var net = continuous + gainRate;
    if (up ? net <= 0 : net >= 0) return null;
    if (!initial.total) return Math.min(MAX_SECONDS, diff / Math.abs(continuous));
    if (!continuous && events.length === 1 && !events[0].gate && up) {
      return Math.min(MAX_SECONDS, Math.ceil(diff / events[0].award) / initial.total);
    }
    if (up && !continuous && events.length === 1 && events[0].gate &&
        diff <= events[0].award && events[0].gate(value)) {
      return 1 / initial.total;
    }
    var jumpMean = gainRate / initial.total;
    var approximateCount = diff / Math.max(jumpMean, 1e-9);
    if (approximateCount > 90) {
      // Overshoot correction avoids excessive repeated sampling for large caps.
      return Math.min(MAX_SECONDS, (diff + (up ? 0.5 * weightedJump / Math.max(gainRate, 1e-9) : 0))
                      / Math.abs(net));
    }

    var trials = 384, sum = 0, valid = 0;
    for (var trial = 0; trial < trials; trial++) {
      var rng = randomGenerator(hash(resourceName) ^ Math.imul(trial + 1, 0x9E3779B1));
      var t = 0, current = value;
      for (var n = 0; n < 750; n++) {
        var rates = activeRates(events, current, daySeconds);
        var linearTime = continuous !== 0 ? (target - current) / continuous : Infinity;
        if (linearTime < 0) linearTime = Infinity;
        if (!rates.total) {
          if (isFinite(linearTime)) { t += linearTime; valid++; sum += t; }
          break;
        }
        var gap = -Math.log(Math.max(1e-12, rng())) / rates.total;
        if (linearTime <= gap) {
          t += linearTime; valid++; sum += t; break;
        }
        t += gap;
        if (t > MAX_SECONDS) break;
        current = Math.max(0, current + continuous * gap);
        var selection = rng() * rates.total;
        for (var k = 0; k < rates.list.length; k++) {
          selection -= rates.list[k].rate;
          if (selection <= 0 || k === rates.list.length - 1) {
            current += rates.list[k].ev.award;
            break;
          }
        }
        if (up ? current >= target : current <= target) {
          sum += t; valid++; break;
        }
      }
    }
    if (valid < trials * 0.95) {
      return Math.min(MAX_SECONDS, diff / Math.abs(net));
    }
    return Math.min(MAX_SECONDS, sum / valid);
  }

  function estimate(g, res) {
    if (!res || !res.name || !g.calendar) return null;
    var max = num(res.maxValue), value = num(res.value);
    var daySeconds = num(g.calendar.ticksPerDay) / num(g.getTicksPerSecondUI());
    if (!(daySeconds > 0)) daySeconds = daySecondsFallback;
    var events = sources(g, res, !!g.isPaused);
    if (!events.length) return null; // Leave ordinary native timing untouched.
    var passive = passiveRate(g, res);
    var expected = passive;
    for (var i = 0; i < events.length; i++) {
      if (!events[i].gate || events[i].gate(value))
        expected += events[i].p * events[i].award / daySeconds;
    }
    if (res.name === 'zebras' && !passive && max > value && value < 1) {
      var zebraChance = 0;
      for (var z = 0; z < events.length; z++)
        if (events[z].key === 'zebraArrival') zebraChance = events[z].p;
      if (max <= 1) return {direction:'cap', seconds:(1 - (num(g.calendar.day) % 1)) * daySeconds};
      if (zebraChance > 0) return {direction:'cap',
        seconds:(1 - (num(g.calendar.day) % 1)) * daySeconds +
                Math.ceil(max - 1) * daySeconds / zebraChance};
      return null;
    }
    var direction = expected > 1e-12 ? 'cap' : expected < -1e-12 ? 'zero' : null;
    if (direction === 'cap' && res.name === 'unicorns' && max > 2 && passive <= 0 &&
        !events.some(function(e){ return e.key === 'rift'; })) return {direction:null};
    if (!direction || (direction === 'cap' && !(max > value)) ||
        (direction === 'zero' && value <= 0)) return {direction:null};
    var target = direction === 'cap' ? max : 0;
    var result = firstPassage(value, target, passive, events, daySeconds, res.name);
    if (!isFinite(result) || result === null || result > MAX_SECONDS) return {direction:null};
    return {direction:direction, seconds:result};
  }

  function removeTiming(html, localizedLabel) {
    var needle = '<br>' + localizedLabel + ': ';
    var begin = html.indexOf(needle);
    if (begin < 0) return html;
    var end = html.indexOf('<br>', begin + needle.length);
    return html.slice(0, begin) + (end < 0 ? '' : html.slice(end));
  }
  function appendNativeStyle(g, html, prediction) {
    var capLabel = $I('res.toCap'), zeroLabel = $I('res.toZero');
    html = removeTiming(removeTiming(html, capLabel), zeroLabel);
    if (!prediction || !prediction.direction) return html;
    var label = prediction.direction === 'cap' ? capLabel : zeroLabel;
    var seconds = Math.max(0, Math.round(prediction.seconds));
    return html + '<br>' + label + ': ~' + g.toDisplaySeconds(String(seconds));
  }

  function attach() {
    if (!global.game || !game.getDetailedResMap || !game.calendar ||
        !game.calendar.getAreAstroEventsUnlocked) return false;
    if (game.getDetailedResMap.kittensEventEta) return true;
    var nativeDetails = game.getDetailedResMap;
    var wrapped = function(res) {
      var html = nativeDetails.call(this, res);
      try {
        var projection = estimate(this, res);
        return projection ? appendNativeStyle(this, html, projection) : html;
      } catch (err) {
        console.warn('Kittens event ETA unavailable for', res && res.name, err);
        return html;
      }
    };
    wrapped.kittensEventEta = true;
    game.getDetailedResMap = wrapped;
    return true;
  }
  global.KittensEventETA = {
    sources:sources, estimate:estimate, firstPassage:firstPassage,
    passiveRate:passiveRate, attach:attach
  };
  (function start() {
    if (!attach()) setTimeout(start, 250);
  })();
})(window);
