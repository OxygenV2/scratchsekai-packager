const test = require('node:test');
const assert = require('node:assert/strict');
const FontManager = require('scratch-vm/src/engine/tw-font-manager');

test('project fonts do not block deserialization when native font loading never settles', async () => {
    const registered = [];
    const runtime = {
        renderer: {
            setCustomFonts (fonts) {
                registered.push(fonts);
                return new Promise(() => {});
            }
        },
        storage: {
            AssetType: {Font: {}},
            load (type, id) {
                return Promise.resolve({
                    assetId: id, dataFormat: 'ttf', data: new Uint8Array([0, 1, 0, 0]),
                    encodeDataURI: () => 'data:font/ttf;base64,AAEAAA=='
                });
            }
        },
        wrapAssetRequest: work => work()
    };
    const fonts = new FontManager(runtime);
    let timer;
    try {
        await Promise.race([
            fonts.deserialize([
                {system: false, family: 'First Font', fallback: 'sans-serif', md5ext: 'first.ttf'},
                {system: false, family: 'Second Font', fallback: 'sans-serif', md5ext: 'second.ttf'}
            ], null, false),
            new Promise((resolve, reject) => {
                timer = setTimeout(() => reject(new Error('Font loading blocked project startup')), 1500);
            })
        ]);
    } finally { clearTimeout(timer); }
    assert.deepEqual(fonts.getFonts().map(font => font.name), ['First Font', 'Second Font']);
    assert.deepEqual(Object.keys(registered.at(-1)), ['"First Font", sans-serif', '"Second Font", sans-serif']);
});
