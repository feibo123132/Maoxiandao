(() => {
  'use strict';
  const Isle = globalThis.Isle;
  const DEFAULTS = {
    left:'KeyA',right:'KeyD',down:'KeyS',jump:'KeyK',attack:'KeyJ',skill:'KeyU',dash:'KeyL',ult:'KeyI',
    tech:'KeyO',interact:'KeyF',red:'Digit1',blue:'Digit2',gold:'Digit3',bag:'KeyB',journal:'KeyQ',talent:'KeyV'
  };
  const KEY_NAMES = {left:'向左',right:'向右',down:'向下',jump:'跳跃',attack:'普通攻击',skill:'专属技',dash:'闪避',ult:'精灵合击'};
  Object.assign(KEY_NAMES,{tech:'职业战技',interact:'交谈 / 捕捉',red:'生命药',blue:'魔力药',gold:'攻击药',
    bag:'背包',journal:'任务',talent:'技能'});
  const EXTRA = {
    ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'jump',
    Space:'jump',KeyW:'jump',ShiftLeft:'dash',ShiftRight:'dash'
  };
  const TOWN_MOVE = {
    KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',
    ArrowUp:'up',ArrowLeft:'left',ArrowDown:'down',ArrowRight:'right'
  };
  const keyText = code => ({
    ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'空格',ShiftLeft:'L⇧',ShiftRight:'R⇧',
    Comma:',',Period:'.',Slash:'/',Semicolon:';',Backquote:'`',Minus:'-',Equal:'='
  }[code] || code.replace(/^(Key|Digit)/,'').replace('Numpad','N'));
  const validKey = code => typeof code === 'string' &&
    /^(Key[A-Z]|Digit[0-9]|Numpad[0-9]|Arrow(Up|Down|Left|Right)|Space|Shift(Left|Right)|Comma|Period|Slash|Semicolon|Minus|Equal)$/.test(code);

  class Input {
    constructor(settings) {
      this.settings = settings;
      this.keys = new Set();
      this.pressed = new Set();
      this.pointers = new Map();
      this.bind(settings.keys);
    }

    bind(map) {
      this.settings.keys = {...map};
      this.settings.labels = {};
      this.actions = {...EXTRA};
      for (const [action,code] of Object.entries(map)) {
        this.actions[code] = action;
        this.settings.labels[action] = keyText(code);
      }
      this.clear();
    }

    remap(action,code) {
      if (!validKey(code) || !(action in DEFAULTS)) return false;
      const map = {...this.settings.keys};
      const old = Object.keys(map).find(a=>map[a] === code);
      if (old) map[old] = map[action];
      map[action] = code;
      this.bind(map);
      return true;
    }

    action(code,town) {
      return town && TOWN_MOVE[code] || this.actions[code];
    }

    down(code,town=false) {
      const action = this.action(code,town);
      if (!action) return false;
      if (!this.keys.has(code)) this.pressed.add(code);
      this.keys.add(code);
      return true;
    }

    up(code) { this.keys.delete(code); }

    contact(pointerId,action) {
      if (!action) { this.pointers.delete(pointerId); return; }
      if (this.pointers.get(pointerId) !== action) this.pressed.add(action);
      this.pointers.set(pointerId,action);
    }

    clear() {
      this.keys.clear();
      this.pointers.clear();
      this.pressed.clear();
    }

    sample(town=false) {
      const keys = {};
      for (const code of this.keys) keys[this.action(code,town)] = true;
      for (const action of this.pointers.values()) keys[action] = true;
      for (const tap of this.pressed) keys[this.action(tap,town) || tap] = true;
      this.pressed.clear();
      return [keys];
    }
  }

  Object.assign(Isle,{Input,KEY_NAMES,DEFAULTS,validKey});
})();
