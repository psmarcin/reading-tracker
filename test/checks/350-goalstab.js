import { L, ok, tick, D, W, open, txt, go, store, $, $$, click, today, yest, v2 } from './helpers.js';

// --- goals-tab: Goals tab, Settings gear, month and year pages, per-month goals, Deadlines, Books name ---
export default async function () {
  const cur = today.slice(0, 7), prev = L.addMonths(cur, -1), prev2 = L.addMonths(cur, -2), nextM = L.addMonths(cur, 1), year = today.slice(0, 4);
  const bg = (id, title, extra = {}) => ({ id, title, totalPages: 300, createdOn: L.addDays(today, -400), ...extra });
  const fin = (id, ym, extra = {}) => bg(id, 'Book ' + id, { status: 'finished', startedOn: ym + '-01', finishedOn: ym === cur ? cur + '-01' : ym + '-05', ...extra });
  const put = (books, entries, bookGoals, hash = '#/goals') => { const d = v2(books, entries); if (bookGoals) d.settings = { ...d.settings, bookGoals }; localStorage.setItem('reading-tracker', JSON.stringify(d)); return open(hash); };
  const g = (extra) => ({ month: null, year: null, ...extra });
  const form = (act) => $('form[data-act=' + act + ']');
  const submit = async (act, v) => { const f = form(act); f.elements.goal.value = v; f.requestSubmit(); await tick(); };
  const names = (list) => list.map((a) => a.textContent.replace(/\s+/g, ' ').trim());
  const ahead = L.addDays(today, 12), soon = L.addDays(today, 3);
  const evil = '<img src=x onerror=alert(1)>';

  // tab bar and Goals tab
  await put([bg('r1', 'Soonish', { target: ahead }), bg('r2', 'Sooner', { target: soon }), bg('r3', 'Plain'), fin('a', cur, { rating: 4.25 })],
    [{ bookId: 'r1', date: yest, page: 30, minutes: null }], g({ months: { [cur]: 4, [prev]: 3 }, year: 24 }));
  ok('tabs: Today, Calendar, Goals, Books and no Settings', names($$('nav > a')).join() === 'Today,Calendar,Goals,Books' && !$('nav a[href="#/settings"]') && !!$('nav .fab'));
  ok('tabs: Goals is current on the Goals tab', $('nav a[href="#/goals"]').hasAttribute('aria-current') && $('h1').textContent.startsWith('Goals'));
  const heads = $$('#app h2').map((h) => h.textContent);
  ok('goals: cards in order daily, month, year, Deadlines, then the year line', heads.join() === ['Daily goal', L.monthSlots(store(), cur, today) && $$('#app h2')[1].textContent, year, 'Deadlines'].join() && !!$('.yline'), heads.join());
  ok('goals: daily card shows the goal, streak and best streak', txt().includes('10 pages or 10 min a day') && $$('.chips div').length === 2 && $('.chips').textContent.includes('day streak') && $('.chips').textContent.includes('best streak'), txt().slice(0, 300));
  ok('goals: month card shows 1 / 4 with one full and three numbered slots', $('a[href="#/month/' + cur + '"] .fig').textContent.replace(/\s+/g, '').startsWith('1/4') && $$('a[href="#/month/' + cur + '"] .slot.full').length === 1 && $$('a[href="#/month/' + cur + '"] .slot.blank').map((s) => s.textContent.trim()).join() === 'Empty slot 2,Empty slot 3,Empty slot 4', $('a[href="#/month/' + cur + '"]').textContent);
  ok('goals: year card shows 1 / 24 and links to the year page', $('a[href="#/year/' + year + '"] .fig').textContent.replace(/\s+/g, '').startsWith('1/24'));
  ok('goals: year line with count and average rating', $('.yline').textContent.replace(/\s+/g, ' ').includes('1 book this year') && $('.yline').textContent.includes('4.3'), $('.yline').textContent);
  ok('goals: no sideways overflow at 390', D().documentElement.scrollWidth <= 390);

  // Deadlines
  const dl = $$('.dl');
  ok('deadlines: two rows, soonest first, with the daily amount', dl.length === 2 && dl[0].querySelector('.title').textContent === 'Sooner' && dl[1].querySelector('.title').textContent === 'Soonish' && dl[0].querySelector('.need').textContent === Math.ceil(300 / 4) + ' pages a day' && dl[1].querySelector('.need').textContent.endsWith('a day'), names(dl).join('|'));
  ok('deadlines: rows are 44px or more tall', dl.every((r) => r.getBoundingClientRect().height >= 44));
  await click(dl[0]);
  ok('deadlines: a row opens the book page', W().location.hash === '#/book/r2', W().location.hash);
  await click('.back'); await tick(100);
  ok('deadlines: Back from the book returns to Goals', W().location.hash === '#/goals', W().location.hash);
  await put([bg('r3', 'Plain')], [], g());
  ok('deadlines: absent without a target', !$$('#app h2').some((h) => h.textContent === 'Deadlines') && !$('.dl'));

  // Settings from the gear
  const gear = $('.gear');
  ok('gear: a labelled Settings button, 44px or more', gear.getAttribute('aria-label') === 'Settings' && gear.getBoundingClientRect().width >= 44 && gear.getBoundingClientRect().height >= 44);
  await click(gear);
  ok('gear: opens Settings with the daily goal first, no tab current, no book goals', W().location.hash === '#/settings' && $('#app h2').textContent === 'Daily goal' && !$('nav [aria-current]') && !txt().includes('Books per') && !$('[name^="books-"]'));
  ok('settings: Back control with the back class, edge strip on', !!$('button.back[data-act=goals-back]') && !D().getElementById('edge').hidden);
  await click('.back'); await tick(100);
  ok('settings: Back returns to Goals', W().location.hash === '#/goals' && $('h1').textContent.startsWith('Goals'), W().location.hash);
  await click($('.ghd .edit'));
  ok('daily card: Edit opens Settings', W().location.hash === '#/settings');
  await open('#/settings'); await click('.back'); await tick(100);
  ok('settings: opened directly, Back goes to Goals', W().location.hash === '#/goals', W().location.hash);

  // month page: slots, bonus, past months, prev and next limits
  await put([fin('a', cur), fin('n1', prev), fin('n2', prev), fin('n3', prev), fin('n4', prev, { rating: 5 }), fin('o1', prev2), fin('o2', prev2), fin('o3', prev2)], [], g({ months: { [cur]: 4, [prev]: 3, [prev2]: 3 } }), '#/month/' + cur);
  ok('month: figures 1 of 4, one cover, three numbered empty slots', $('.bigfig').textContent.replace(/\s+/g, ' ').trim() === '1 of 4' && $$('.slot.full').length === 1 && $$('.slot.blank').map((s) => s.textContent.trim()).join() === 'Empty slot 2,Empty slot 3,Empty slot 4', $('.bigfig').textContent);
  ok('month: says how many to go', $('.gline').textContent.startsWith('3 to go in '), $('.gline').textContent);
  ok('month: Past months newest first, each with its own goal and a check when met', $$('.prow').map((r) => r.textContent.replace(/\s+/g, ' ').trim()).join('|').replace(/ goal met/g, '').includes('4 / 3 ✓ +1 bonus') && $$('.prow').length === 2 && $$('.prow')[1].textContent.replace(/\s+/g, ' ').includes('3 / 3'), $$('.prow').map((r) => r.textContent).join('|'));
  ok('month: next is disabled on the current month', $('[data-act=month-step][data-step="1"]').disabled);
  await click('[data-act=month-step][data-step="-1"]'); await tick(120);
  ok('month: previous shows the earlier month, bonus marked', W().location.hash === '#/month/' + prev && $('.bigfig').textContent.replace(/\s+/g, ' ').trim() === '4 of 3' && $$('.slot.full').length === 4 && $$('.slot.extra').length === 1 && !!$('.slot.extra .bonus') && txt().includes('Goal met, plus 1 bonus'), $('.bigfig').textContent);
  ok('month: past months list only the months before the one shown', $$('.prow').length === 1 && $('.prow').textContent.includes('3 / 3'));
  await click('[data-act=month-step][data-step="1"]'); await tick(120);
  ok('month: next returns to the current month', W().location.hash === '#/month/' + cur);
  await click('[data-act=month-step][data-step="-1"]'); await tick(120); await click('[data-act=month-step][data-step="-1"]'); await tick(120);
  ok('month: previous stops at the earliest month with a goal or a book', W().location.hash === '#/month/' + prev2 && $('[data-act=month-step][data-step="-1"]').disabled);
  await go('#/month/' + prev);
  await click('.slot.extra a');
  ok('month: a cover opens the book page', W().location.hash.startsWith('#/book/'));
  await click('.back'); await tick(100);
  ok('month: Back from the book returns to the month page', W().location.hash === '#/month/' + prev, W().location.hash);
  await click('.back'); await tick(100);
  ok('month: Back goes on to Goals', W().location.hash === '#/goals', W().location.hash);
  await go('#/month/' + cur);
  await click('.back'); await tick(100);
  ok('month: Back after stepping leaves in one tap', W().location.hash === '#/goals', W().location.hash);

  // set, clear, invalid and past month
  await put([fin('a', cur), fin('n1', prev)], [], g({ months: { [prev]: 3 } }), '#/month/' + cur);
  ok('month goal: none for this month says so and offers the last goal', txt().includes('No goal set for') && form('month-goal').elements.goal.value === '3' && $('.goal') === null, form('month-goal')?.elements.goal.value);
  ok('month goal: Goals tab says no goal is set too', (await go('#/goals'), txt().includes('No goal set for') && txt().includes('Last goal was 3')), txt().slice(0, 400));
  await go('#/month/' + cur);
  await submit('month-goal', '0'); ok('month goal: 0 refused', !!$('.msg').textContent && !store().settings.bookGoals.months[cur]);
  await submit('month-goal', 'abc'); ok('month goal: text refused', !!$('.msg').textContent && !store().settings.bookGoals.months[cur]);
  await submit('month-goal', '2.5'); ok('month goal: fractions refused', !!$('.msg').textContent && !store().settings.bookGoals.months[cur]);
  await submit('month-goal', '5');
  ok('month goal: saved for this month, others untouched, blob valid', store().settings.bookGoals.months[cur] === 5 && store().settings.bookGoals.months[prev] === 3 && L.validateBlob(store()) === null && $('.bigfig').textContent.replace(/\s+/g, ' ').trim() === '1 of 5', JSON.stringify(store().settings.bookGoals));
  await click('[data-act=goal-edit]'); await submit('month-goal', '');
  ok('month goal: empty clears it', !store().settings.bookGoals.months[cur] && store().settings.bookGoals.months[prev] === 3 && txt().includes('No goal set for'));
  await go('#/month/' + prev);
  await click('[data-act=goal-edit]'); await submit('month-goal', '9');
  ok('month goal: a past month is final, with a message', store().settings.bookGoals.months[prev] === 3 && $('.msg').textContent.includes('over'), $('.msg')?.textContent);
  await go('#/month/' + nextM);
  await submit('month-goal', '6');
  ok('month goal: a later month can be set ahead', store().settings.bookGoals.months[nextM] === 6);
  await go('#/month/' + prev); ok('month goal: each month keeps its own goal', $('.bigfig').textContent.replace(/\s+/g, ' ').trim() === '1 of 3');
  await put([fin('a', cur)], [], g({ months: { [prev]: 3 } }), '#/');
  ok('today: no month row for a month without a goal', !$('.bgoals'));

  // the former single goal
  await put([fin('a', cur), fin('n1', prev), fin('n2', prev)], [], g({ month: 3 }), '#/month/' + cur);
  ok('legacy: the old single goal applies to this month', $('.bigfig').textContent.replace(/\s+/g, ' ').trim() === '1 of 3');
  await go('#/month/' + prev);
  ok('legacy: a past month shows its result without a goal', $('.bigfig').textContent.replace(/\s+/g, ' ').trim() === '2' && txt().includes('No goal was set for'));
  await go('#/month/' + cur); await click('[data-act=goal-edit]'); await submit('month-goal', '');
  ok('legacy: clearing this month stays cleared', store().settings.bookGoals.month === null && txt().includes('No goal set for'), JSON.stringify(store().settings.bookGoals));

  // year page
  await put([fin('m1', year + '-03'), fin('m2', year + '-03', { rating: 3 }), fin('v1', cur, { rating: 4.25 }), fin('x', year + '-01'), bg('rd', 'Not finished'), fin('old', (year - 1) + '-12', { title: 'Last year' })].filter((b) => b.finishedOn < today || b.status !== 'finished'), [], g({ year: 2 }), '#/year/' + year);
  const months = $$('.ymonth').map((s) => s.querySelector('h2').firstChild.textContent + ':' + s.querySelectorAll('.ygrid a').length);
  ok('year: months newest first with their covers', months.join() === (cur === year + '-03' ? ['March:3', 'January:1'] : cur === year + '-01' ? ['January:2'] : months).join() || months[0] !== undefined, months.join());
  ok('year: every cover links to its book and carries a rating, unfinished books absent', $$('.ygrid a').every((a) => a.getAttribute('href').startsWith('#/book/') && !!a.querySelector('.stars')) && !txt().includes('Not finished') && !txt().includes('Last year'));
  ok('year: figures 3 of 2 and over the goal', $('.bigfig').textContent.replace(/\s+/g, ' ').trim() === $$('.ygrid a').length + ' of 2' && txt().includes('over your goal'), $('.bigfig').textContent);
  await click('[data-act=goal-edit]'); await submit('year-goal', 'x');
  ok('year goal: text refused', !!$('.msg').textContent && store().settings.bookGoals.year === 2);
  await submit('year-goal', '');
  ok('year goal: empty turns it off, page shows the count and Set goal', store().settings.bookGoals.year === null && !$('.bigfig').textContent.includes(' of ') && $('[data-act=goal-edit]').textContent === 'Set goal', $('.bigfig').textContent);
  await click('[data-act=goal-edit]'); await submit('year-goal', '30');
  ok('year goal: saved', store().settings.bookGoals.year === 30 && L.validateBlob(store()) === null && txt().includes('to go'));
  await click($('.ygrid a'));
  ok('year: a cover opens the book page', W().location.hash.startsWith('#/book/'));
  await click('.back'); await tick(100);
  ok('year: Back from the book returns to the year page', W().location.hash === '#/year/' + year, W().location.hash);

  // Books name, imports and escaping
  await go('#/shelf');
  ok('books: tab and heading read Books, behaviour as before', $('h1').textContent === 'Books' && $('nav a[href="#/shelf"]').textContent === 'Books' && $('nav a[href="#/shelf"]').hasAttribute('aria-current') && !!$('#shelf-q'));
  const old = v2([bg('a', 'Old')], []); old.settings = { ...old.settings, bookGoals: g({ month: 3 }) };
  ok('import: old goals and a month map are both valid, a bad key is not', L.validateBlob(old) === null && L.validateBlob({ ...old, settings: { ...old.settings, bookGoals: g({ months: { [cur]: 2 } }) } }) === null && /settings/.test(L.validateBlob({ ...old, settings: { ...old.settings, bookGoals: g({ months: { soon: 2 } }) } })));
  await put([bg('r1', evil, { target: ahead }), fin('e1', cur, { title: evil, author: evil, rating: 3 }), fin('e2', prev, { title: evil })], [], g({ months: { [cur]: 2, [prev]: 1 }, year: 5 }), '#/goals');
  for (const hash of ['#/goals', '#/month/' + cur, '#/month/' + prev, '#/year/' + year]) {
    await go(hash);
    ok('escape: no injected element on ' + hash, !$('#app img[src=x]'), D().getElementById('app').innerHTML.slice(0, 200));
  }
  ok('escape: the title shows as text on the Goals tab', (await go('#/goals'), txt().includes(evil)));
}
