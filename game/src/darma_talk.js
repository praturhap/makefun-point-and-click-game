// Pak Darma's conversation tree. He remembers: his greeting and his topics shift with what Nara has done.

import { state, flag, discover } from './state.js';
import { say, ask } from './dialogue.js';
import { beginEnding } from './screens.js';

const D = (text) => ['Pak Darma', text];

/** A greeting that reflects the night so far. */
function greeting() {
  const visit = state.visits.darma;
  if (visit === 1) {
    return [D('Keeper Nara! Sit, sit. The fog is thick as porridge tonight.'), D('My lantern is dry and my matches swam in last week’s rain. I cannot see my own hands.')];
  }
  if (state.found.has('bell') && !flag('lanternLit') && visit === 2) {
    return [D('I heard you ring my bell. Forty years I have rung it, and tonight it finally rang back.')];
  }
  if (flag('lampLit') && !flag('lensClean')) {
    return [D('I see a glow in your tower, keeper... but smudged, like a candle in a sack. Something blinds it.')];
  }
  if (flag('doorOpen')) {
    return [D('So the old key still turns! Wirya would be proud. Now: the lamp. Feed it, wake it, clean its eyes.')];
  }
  if (flag('lanternLit')) {
    return [D('There are my hands again. And there is my keeper. Does the tower door yield?')];
  }
  if (flag('lanternOiled')) {
    return [D('You filled it! Oil first, then fire. Never the other way round.')];
  }
  return [D('Back already? My lantern is still dark, and so am I.')];
}

function topics() {
  const asked = (k) => state.found.has(k);
  const list = [];
  if (!asked('darma_boat')) {
    list.push({
      text: 'Who is out there in the fog?',
      run: () => {
        discover('darma_boat');
        say([
          D('My son Bima, and the Kenanga. Gone out for the late tide before the weather turned.'),
          D('The Authority says a machine will watch the water from dawn. Machines do not worry, keeper. A boat wants someone to worry.'),
        ], menu);
      },
    });
  }
  if (!flag('lanternLit') && !asked('darma_lantern')) {
    list.push({
      text: 'What is wrong with your lantern?',
      run: () => {
        discover('darma_lantern');
        say([
          D('Dry. Oil first, then fire. A lantern is a promise, and the order matters.'),
          'There is a can of oil up at the shed, and matches in my cottage window.',
        ], menu);
      },
    });
  }
  if (!flag('keyGiven') && !asked('darma_key')) {
    list.push({
      text: 'Wirya’s spare key. Do you still have it?',
      run: () => {
        discover('darma_key');
        say([
          D('Hm. Something rattles in my coat. But my hands are cold and dark, and a man gives nothing away blind.'),
          D('Bring me light, keeper, and we shall talk.'),
        ], menu);
      },
    });
  }
  if (flag('keyGiven') && !flag('lampComplete') && !asked('darma_lamp')) {
    list.push({
      text: 'How do I wake the lamp?',
      run: () => {
        discover('darma_lamp');
        say([
          D('Wirya taught me this much. The lamp is thirsty first: oil in the bowl.'),
          D('Then a flame to the wick. Then wipe the great lens, or the salt will drown your beam.'),
        ], menu);
      },
    });
  }
  if (!asked('darma_wirya')) {
    list.push({
      text: 'Tell me about Keeper Wirya.',
      run: () => {
        discover('darma_wirya');
        say([
          D('He kept this light thirty winters. He taught you the stairs, remember? Eighty-one.'),
          flag('lanternLit')
            ? D('He gave me that key the night he fell ill. He said: it will go to whoever lights a lamp for someone else.')
            : D('He said a keeper is not the one who holds the key, but the one who will not let the dark win.'),
        ], menu);
      },
    });
  }
  if (flag('readNotice') && !asked('darma_auto')) {
    list.push({
      text: 'They are automating the light tonight.',
      run: () => {
        discover('darma_auto');
        say([
          D('I know. I saw their boat come and go.'),
          D('Do it well tonight, keeper. Then they can build their machine. Let them learn from what you leave.'),
        ], menu);
      },
    });
  }
  list.push({ text: 'I will be back, Pak.', run: () => say([D('The tide waits for no one, but I will be here, keeper.')]) });
  return list;
}

function menu() {
  ask(topics());
}

export function talkToDarma() {
  state.visits.darma++;
  if (flag('boatHome')) return finale();
  say(greeting(), menu);
}

function finale() {
  discover('darma_home');
  say([
    D('Keeper. Look at that: two lanterns on my jetty, and the second one is my son.'),
    D('You lit the way, and I lit my own lantern, and between the two of us the sea gave him back.'),
    D('Stay, Nara. Tomorrow is for the Authority. Tonight, we are a lighthouse.'),
  ], () => beginEnding());
}

/** Bima on the Kenanga, a short thanks that also counts as a story found. */
export function bimaGreets() {
  discover('bima');
  say([
    ['Bima', 'Keeper! I saw your light from three miles out, brightest it has ever been!'],
    ['Bima', 'The fog swallowed everything except you. Tell my father I am home, and that I was not scared. Much.'],
  ]);
}
