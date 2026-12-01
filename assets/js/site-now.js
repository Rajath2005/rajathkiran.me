/**
 * Time-aware labels, so the site never says "2026" or "7th semester" after they stop being true.
 *
 * Rules (VTU 2022 scheme, B.E. CSE, 2027 passing batch, VCET Puttur):
 *   - Availability year = the current calendar year. It becomes 2027 on 1 January 2027.
 *   - Semester: odd semesters start in August, even ones in January. Aug 2023 = sem 1, so
 *     Aug-Dec 2026 = sem 7 and Jan-Jul 2027 = sem 8. From Aug 2027 the student has graduated.
 *
 * Markup: <span data-now="year">2026</span>. The text inside is the fallback if JS is off.
 * Keys: year, standing ("4th-year"), semester ("7th semester"), study ("4th-year, 7th semester"),
 *       interns ("2026 internships").
 */
(function () {
  var START_YEAR = 2023, BATCH_YEAR = 2027;

  function ordinal(n) {
    var s = ['th', 'st', 'nd', 'rd'], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  function compute(date) {
    var y = date.getFullYear(), m = date.getMonth(); // 0-11
    var sem = 2 * (y - START_YEAR) + (m >= 7 ? 1 : 0); // Aug START_YEAR = start of sem 1; the even semester starts in January
    var graduated = sem > 8;
    var standing, semester, study;
    if (sem < 1) { standing = 'incoming'; semester = ''; study = 'incoming student'; }
    else if (graduated) { standing = 'graduate'; semester = ''; study = 'B.E. graduate (' + BATCH_YEAR + ' batch)'; }
    else {
      standing = ordinal(Math.ceil(sem / 2)) + '-year';
      semester = ordinal(sem) + ' semester';
      study = standing + ', ' + semester;
    }
    return { year: y, sem: sem, graduated: graduated, standing: standing, semester: semester, study: study, interns: y + ' internships' };
  }

  var now = compute(new Date());
  window.RK_NOW = now;
  window.RK_NOW_COMPUTE = compute;

  function apply(root) {
    var els = (root || document).querySelectorAll('[data-now]');
    for (var i = 0; i < els.length; i++) {
      var v = now[els[i].getAttribute('data-now')];
      if (v !== undefined && v !== '') els[i].textContent = v;
    }
  }
  window.RK_NOW_APPLY = apply;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { apply(); });
  else apply();
})();
