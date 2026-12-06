// Every hotspot's answers: what examining, taking and using each item does, and the oil → flame → glass chain.

import { state, flag, setFlag, giveItem, solve, discover } from './state.js';
import { say } from './dialogue.js';
import { sfx } from './audio.js';
import { goTo, currentScene } from './scenes.js';
import { kindOf } from './hotspots.js';
import { talkToDarma, bimaGreets } from './darma_talk.js';

const H = {};

// ---------------------------------------------------------------- shared moves

function take(item, flagName, step, line) {
  sfx.pickup();
  giveItem(item);
  setFlag(flagName);
  solve(step);
  say(line);
}

/** An item used where it does not belong: a story-sensible refusal, never a random combination. */
function wrongUse(itemId, hs) {
  sfx.nope();
  const what = hs.label.toLowerCase();
  const lines = {
    oil: `Oil is for things that burn, not for the ${what}.`,
    matches: `Three matches won't stretch far. I'll not waste one on the ${what}.`,
    rag: `Rubbing the ${what} with a rag won't change the night.`,
    key: `The key doesn't belong to the ${what}.`,
  };
  say(lines[itemId] || `That won't help with the ${what}.`);
}

/** Lamp oiled, lit and its lens clean: the light finally works, and the boat answers. */
function checkLampComplete() {
  if (!flag('lampLit') || !flag('lensClean') || flag('lampComplete')) return;
  setFlag('lampComplete');
  state.anim.flare = 1;
  sfx.chime();
  say(['The beam leaps out across the water, clean and gold.', 'Far out in the fog, a horn answers.'], () => {
    setFlag('boatHome');
    solve('boatHome');
    sfx.horn();
    say(['The Kenanga is coming in, riding my light.', 'Pak Darma will want to see this. Down to the jetty.']);
  });
}

function pourOil(flagName, step, line) {
  sfx.pour();
  setFlag(flagName);
  solve(step);
  say(line);
}

// ---------------------------------------------------------------- the headland

H['cliff.door'] = {
  look: () => {
    if (flag('doorOpen')) return say('The door stands open. Eighty-one steps to the lamp.');
    say([
      'The lamp is thirsty. It needs oil before it can burn.',
      'The Authority men drained it this morning, and locked the door behind them.',
      'My own key went off with their boat. Wirya had a spare... Pak Darma kept it once.',
    ]);
  },
  act: () => {
    if (flag('doorOpen')) return goTo('lamp', 'fromCliff');
    sfx.nope();
    say(['Locked tight.', 'Wirya had a spare key. Pak Darma would know where it went.']);
  },
  items: {
    key: () => {
      sfx.door();
      setFlag('doorOpen');
      solve('door');
      say(['The key turns like a breath let go.', 'Eighty-one steps. Let us climb.'], () => goTo('lamp', 'fromCliff'));
    },
  },
};

H['cliff.window'] = {
  look: () => say(flag('took_matches')
    ? 'My cottage window. The candle burns on, though the keeper is nearly done.'
    : 'My cottage window. A matchbox sits on the sill, overlooked by the Authority men.'),
  act: () => {
    if (flag('took_matches')) return H['cliff.window'].look();
    take('matches', 'took_matches', 'matches', 'Matchbox. Three left, dry as a promise.');
  },
};

H['cliff.shed'] = {
  look: () => say(flag('took_oil')
    ? 'The oil shed smells of tar and rope. Nothing else left worth carrying.'
    : 'The oil shed. One can behind the barrel, missed by the Authority men.'),
  act: () => {
    if (flag('took_oil')) return H['cliff.shed'].look();
    take('oil', 'took_oil', 'oil', 'Half a can of lamp oil. Enough for a lantern and a lamp, if I am careful.');
  },
};

H['cliff.clothesline'] = {
  look: () => say(flag('took_rag')
    ? 'My shirt and my striped sarong, stiff with salt. They will dry by morning. I will not be here to see it.'
    : 'A blue rag hangs among my washing, soft and damp with sea air.'),
  act: () => {
    if (flag('took_rag')) return H['cliff.clothesline'].look();
    take('rag', 'took_rag', 'rag', 'A rag, stiff with salt but soft in the middle. Good for glass.');
  },
};

H['cliff.telescope'] = {
  look: () => {
    discover('telescope');
    if (flag('boatHome')) return say('Through the glass: the Kenanga, tied up at the jetty, warm light on the planks.');
    if (flag('lampComplete')) return say('Through the glass: a small boat riding the beam toward the jetty.');
    say([
      'Through the glass: fog, and one small yellow spark far out.',
      "That is Bima's boat, the Kenanga. He is running blind, and the fog will not lift by itself.",
    ]);
  },
};

H['cliff.gull'] = {
  look: () => say('A gull on a fence post, judging me. He has judged me since spring.'),
  act: () => {
    discover('gull');
    sfx.gull();
    say([['Gull', 'Hrraaah.'], 'Yes, I know. No fish tonight. Not for either of us.']);
  },
};

H['cliff.notice'] = {
  look: () => {
    setFlag('readNotice');
    discover('notice');
    say([
      'NOTICE: Tanjung Senja Light will be automated from dawn. The keeper’s post is discontinued.',
      'Under it, in pencil, someone has written: Who will watch the boats?',
      'Tonight is the last night this lamp needs a person. I would like it to be a good night.',
    ]);
  },
};

H['cliff.steps'] = {
  look: () => say('Steps down to the jetty. Pak Darma sits at the bottom, a tiny shape in a lot of fog.'),
};

// ---------------------------------------------------------------- the lamp room

H['lamp.window'] = {
  look: () => {
    discover('window');
    if (flag('boatHome')) return say('The beam sweeps the water. Down at the jetty, two lanterns now, side by side.');
    if (flag('lampComplete')) return say('The light reaches the boat. It turns toward us like a sunflower.');
    say(['Fog rolling in like wet wool.', 'Far out, one yellow spark: the Kenanga, lost and still looking.']);
  },
};

H['lamp.barometer'] = {
  look: () => {
    discover('barometer');
    say('The needle has fallen past STORM. Fog tonight, and hard weather before dawn.');
  },
};

H['lamp.logbook'] = {
  look: () => {
    setFlag('readLog');
    discover('logbook');
    if (flag('boatHome')) return say('A new line, in my hand now: All boats home. N.');
    say([
      "Keeper Wirya's logbook. The last page, in his steady hand:",
      'Never let the lamp go dark with a boat out. Oil, flame, glass. In that order.',
    ]);
  },
};

H['lamp.stairs'] = {
  look: () => say('The spiral stairs wind down into the dark. Eighty-one steps, and I know each one.'),
};

H['lamp.lens'] = {
  look: () => say(flag('lensClean')
    ? 'Clear as winter ice. Every prism is awake.'
    : 'A beehive of glass prisms, furred white with salt. Any light would drown in it.'),
  items: {
    rag: () => {
      if (flag('lensClean')) return say('Already clean. It squeaks when I touch it.');
      sfx.wipe();
      setFlag('lensClean');
      solve('lensClean');
      state.anim.lensWipe = 0;
      say('Salt comes away in grey curls. Underneath the glass is clear as winter ice.', checkLampComplete);
    },
    oil: () => { sfx.nope(); say('The lens is not thirsty. The lamp is.'); },
    matches: () => { sfx.nope(); say('Fire belongs in the burner, not on the glass.'); },
  },
};

H['lamp.lamp'] = {
  look: () => {
    if (flag('lampLit')) return say('It burns steady, a small gold sun inside a glass bell.');
    if (flag('lampOiled')) return say('Oiled and ready. Now it wants a flame.');
    say('The burner: a brass bowl, the wick dry and curled. The lamp is thirsty. It needs oil before it can burn.');
  },
  items: {
    oil: () => {
      if (flag('lampOiled')) return say('The reservoir is full. More would only spill.');
      pourOil('lampOiled', 'lampOiled', 'The oil seeps up the wick, and the brass bowl shines like honey.');
    },
    matches: () => {
      if (flag('lampLit')) return say('It is already burning. No need to waste another.');
      if (!flag('lampOiled')) {
        sfx.nope();
        return say('A dry wick only scorches. Oil first, Nara.');
      }
      sfx.match();
      setTimeout(() => sfx.whump(), 260);
      setFlag('lampLit');
      solve('lampLit');
      state.anim.flare = 1;
      if (!flag('lensClean')) {
        say(['WHUMP. Flame.', 'But the lens is furred with salt, and the light comes out a smudge. The glass needs cleaning.']);
      } else checkLampComplete();
    },
    rag: () => { sfx.nope(); say('The little chimney is clean enough. It is the great lens that is blind.'); },
  },
};

// ---------------------------------------------------------------- the jetty

H['dock.darma'] = {
  look: () => say('Pak Darma. Seventy years of salt in his skin. He mends nets he no longer needs.'),
  act: () => talkToDarma(),
  items: {
    oil: () => { sfx.nope(); say('He needs the flame more than the can. His lantern, perhaps?'); },
    matches: () => { sfx.nope(); say('His hands are too cold to strike them. His lantern, perhaps?'); },
  },
};

H['dock.lantern'] = {
  look: () => {
    if (flag('lanternLit')) return say("Pak Darma's storm lantern, burning warm. It makes his hands look like hands again.");
    if (flag('lanternOiled')) return say('Filled to the brim, but dark. It wants a flame.');
    say("Pak Darma's storm lantern on the mooring post. Cold glass, a dry reservoir.");
  },
  items: {
    oil: () => {
      if (flag('lanternOiled')) return say('Full already.');
      pourOil('lanternOiled', 'lanternOiled', 'The wick drinks until the reservoir shines.');
    },
    matches: () => {
      if (flag('lanternLit')) return say('It is burning already.');
      if (!flag('lanternOiled')) {
        sfx.nope();
        return say('The wick is bone dry. It would flare and die. Oil first, then fire.');
      }
      sfx.match();
      setFlag('lanternLit');
      solve('lantern');
      state.talking = null;
      say([
        'The flame catches, small and steady.',
        ['Pak Darma', 'Ahh... there are my hands. I had begun to think I had lost them with the light.'],
        ['Pak Darma', 'You lit my lantern before you asked me for a thing, keeper. Fair is fair.'],
        ['Pak Darma', "Wirya's spare key. He said: whoever lights a lamp for a stranger has earned the other one."],
      ], () => {
        sfx.pickup();
        giveItem('key');
        setFlag('keyGiven');
        solve('key');
        say('A brass key, warm from his pocket. The tower door, then.');
      });
    },
  },
};

H['dock.skiff'] = {
  look: () => say(flag('boatHome')
    ? 'The Melati and the Kenanga, side by side, bumping gently like old friends.'
    : 'The skiff Melati. Too small for the open fog. Bima took the big boat, Kenanga, out before the weather turned.'),
};

H['dock.nets'] = {
  look: () => say('Tarred nets, floats and a crate of hooks. Nothing here that burns, pours or shines.'),
};

H['dock.bell'] = {
  look: () => H['dock.bell'].act(),
  act: () => {
    sfx.bell();
    state.anim.bell = 1;
    discover('bell');
    if (flag('boatHome')) return say('The bell rings, and a horn answers from right beside us. Kenanga, safe.');
    say(['Dong. The note rolls out over the water.', 'Far away, thin as thread, a horn answers. He is alive out there.']);
    setTimeout(() => sfx.horn(), 1400);
  },
};

H['dock.far_light'] = {
  look: () => {
    discover('far_light');
    if (flag('lampComplete')) return say('The beam sweeps the fog like a hand through water.');
    say('My tower, black against the last of the sky. Tonight it is lit by no one.');
  },
};

H['dock.steps'] = {
  look: () => say('The steps climb back to the headland. My tower stands guard at the top.'),
};

H['dock.kenanga'] = {
  look: () => say('The Kenanga, home. Bima is coiling rope and trying not to look relieved.'),
  act: () => bimaGreets(),
};

// ---------------------------------------------------------------- entry point

export function interact(hs, mode, itemId) {
  const h = H[`${state.scene}.${hs.id}`];
  if (!h) return;
  if (mode === 'item') {
    if (h.items && h.items[itemId]) return h.items[itemId]();
    return wrongUse(itemId, hs);
  }
  if (mode === 'act' && h.act) return h.act();
  if (mode === 'look' && h.look) return h.look();
  if (kindOf(hs) === 'exit') {
    sfx.step();
    return goTo(hs.to, `from${currentScene().id[0].toUpperCase()}${currentScene().id.slice(1)}`);
  }
  if (h.look) h.look();
}
