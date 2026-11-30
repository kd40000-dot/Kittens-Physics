#!/usr/bin/env python3
"""Install independently selectable base (10/12) and digit style (Arabic/Draft A).

Run from repository root as:
    python3 phone/patch-numeral-preferences.py /path/to/apktool-decoded

The original APK's signing identity, data, manifests and game logic are not
modified by this script. Build, align, sign with the existing key separately.
"""
from pathlib import Path
import sys


def patch(decoded, repo_root):
    public = Path(decoded) / 'assets' / 'public'
    source = repo_root / 'phone' / 'duodecimal-phone.js'
    if not source.is_file():
        raise ValueError('Missing phone/duodecimal-phone.js source')
    game_display = public / 'phone' / 'duodecimal-phone.js'
    if not game_display.is_file():
        raise ValueError('This APK does not include the existing numeral patch')
    game_display.write_bytes(source.read_bytes())

    component = '''// Independent display-only radix and glyph-style settings. Intentionally
// stored per device, not in synced game saves or numeric game state.
WNumeralDisplayOpt = React.createClass({
    displayName: 'WNumeralDisplayOpt',
    getInitialState: function(){
        return window.KittensDuodecimal ? KittensDuodecimal.getPreferences() : {base:'12',style:'custom'};
    },
    _baseChange: function(evt){
        if(!window.KittensDuodecimal)return;
        var prefs=KittensDuodecimal.setPreferences({base:evt.target.value});
        this.setState(prefs);
    },
    _styleChange: function(evt){
        if(!window.KittensDuodecimal)return;
        var prefs=KittensDuodecimal.setPreferences({style:evt.target.value});
        this.setState(prefs);
    },
    render: function(){
        return $r('div',{'data-dozenal-skip':'numeral-preferences'},[
            $r('ul',{},[$r('li',{},[
                $r(WSmartSelect,{
                    title:'Number base', opensIn:'page',
                    items:[
                        {value:'10',label:'Decimal (base 10)'},
                        {value:'12',label:'Duodecimal (base 12)'}
                    ],
                    selectedValue:this.state.base,
                    onChange:this._baseChange
                })
            ])]),
            $r('ul',{},[$r('li',{},[
                $r(WSmartSelect,{
                    title:'Numeral style', opensIn:'page',
                    items:[
                        {value:'standard',label:'Arabic numerals (0–9; A/B in base 12)'},
                        {value:'custom',label:'Custom Draft A glyphs'}
                    ],
                    selectedValue:this.state.style,
                    onChange:this._styleChange
                })
            ])]),
            $r('div',{className:'list-block-label'},
                'These are independent display settings. Game calculations, saves, pairing codes and resource sync stay unchanged.')
        ]);
    }
});

'''
    options = public / 'mobile/jsx/popups/options.jsx.js'
    text = options.read_text(encoding='utf-8')
    if 'WNumeralDisplayOpt = React.createClass' not in text:
        marker = 'WOptionsPopup = React.createClass({'
        if text.count(marker) != 1:
            raise ValueError('Expected Options component insertion point not found')
        text = text.replace(marker, component + marker, 1)
    row = '                        $r(WNumeralDisplayOpt, {}),'
    if row not in text:
        marker = '                        $r(WSimpleOpt, {title: $I("opts.percentage"), opt: "usePercentageResourceValues", desc: $I("opts.percentage.desc")}),'
        if text.count(marker) != 1:
            raise ValueError('Expected Options interface insertion point not found')
        text = text.replace(marker, row + '\n' + marker, 1)
    if text.count('WNumeralDisplayOpt = React.createClass') != 1 or text.count(row) != 1:
        raise ValueError('Number selection Options elements duplicated')
    options.write_text(text, encoding='utf-8')
    for entry in ('index.html','index-mobile.html'):
        html = (public / entry).read_text(encoding='utf-8')
        if html.count('src="phone/duodecimal-phone.js"') != 1:
            raise ValueError('Missing numeral script reference in ' + entry)
    print('Installed independent numeral preferences and reversible numeral renderer.')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        raise SystemExit('Usage: patch-numeral-preferences.py <apktool-decoded-dir>')
    patch(sys.argv[1], Path(__file__).resolve().parent.parent)
