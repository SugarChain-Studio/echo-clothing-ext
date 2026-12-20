import { Tools } from "@mod-utils/Tools";
import { AssetManager } from "@local/AssetManager";
import { Layer, Type } from "@local/lib/type";
import { createAfterDrawProcess } from "@local/lib/draw";

/** @type {Partial<CustomAssetDefinitionItem>} */
const itemAttr = {
    AllowLock: true,
    Difficulty: 8,
    Time: 30,
    Audio: "FuturisticApply",
    Effect: [E.BlockMouth],
    Prerequisite: ["GagFlat"],
};

/** @type {CustomAssetDefinition} */
const asset = {
    Name: "EFMask",
    Random: false,
    Left: 200,
    Top: 160,
    ParentGroup: {},
    DynamicGroupName: "ItemMouth",
    Category: ["SciFi"],
    Fetish: ["Metal"],
    Prerequisite: "GagFlat",
    DrawLocks: false,
    Effect: [E.UseRemote, E.BlockMouth],
    Layer: [
        { Color: ["#131313"], Name: "frame_diff" },
        Layer.screen({ Name: "frame_gloss" }),
        { Color: ["#7F7F7F"], Name: "metal_diff" },
        Layer.screen({ Name: "metal_gloss" }),
        { Color: ["#4D305B"], Name: "mask_diff" },
        { Color: ["#B57CC1"], Name: "cover1", AllowTypes: { v: 1 }, CopyLayerColor: "mask_diff" },
        { Color: ["#F4A9FF"], Name: "cover2", AllowTypes: { v: 2 }, CopyLayerColor: "mask_diff" },
        Layer.screen({ Name: "mask_gloss" }),
        { Name: "light1", HasImage: false },
        { Name: "light2", HasImage: false },
    ],
};

const layerNames = {
    CN: {
        frame_diff: "边框",
        metal_diff: "金属",
        light2: "灯光2",
        mask_diff: "面具",
        light1: "灯光1",
    },
    EN: {
        frame_diff: "Frame",
        metal_diff: "Metal",
        light2: "Light 2",
        mask_diff: "Mask",
        light1: "Light 1",
    },
};

const translation = {
    CN: "EvilFall 面具",
    EN: "EvilFall Mask",
};

const itemAssetBase = /** @type {CustomAssetDefinitionItem} */ ({ ...asset, ...itemAttr });

/**
 * @typedef {object} CanvasCacheData
 * @property {HTMLCanvasElement} canvas
 */

/** @type {ExtendedItemScriptHookCallbacks.ScriptDraw<ModularItemData, CanvasCacheData>} */
function scriptDraw(data, originalFunction, drawData) {
    const { C, Item, PersistentData } = drawData;
    const Data = PersistentData();

    if ((Item.Property?.TypeRecord?.f ?? 0) === 0) {
        Tools.drawUpdate(C, Data);
    }
}

const afterDraw = createAfterDrawProcess("modular", /** @type {CanvasCacheData} */ ({})).onLayer(
    ["light2", "light1"],
    (drawData) => {
        const { C, A, X, Y, L, Color, Property, PersistentData, drawCanvas, drawCanvasBlink, AlphaMasks } = drawData;

        const phase = {
            light2: 0,
            light1: 1.4,
        };

        const thisPhase = phase[/** @type {keyof typeof phase} */ (L)] || 0.1;

        const data = PersistentData();

        const canvas = (data.canvas ??= AnimationGenerateTempCanvas(C, A, 180, 50));

        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        Tools.getAssetImageThen(drawData).then((img) => {
            if ((Property.TypeRecord?.f ?? 0) === 0) {
                const Alpha =
                    Math.sin((Date.now() / 1000 + C.MemberNumber) * Math.PI * 2 * 0.2 + thisPhase) * 0.3 + 0.7;
                ctx.fillStyle = `${Color}${Alpha.toString(16).slice(2, 4)}`;
            } else {
                ctx.fillStyle = `${Color}`;
            }

            ctx.fillRect(0, 0, canvas.width, canvas.height);
            DrawImageEx(img, ctx, 0, 0, { BlendingMode: "destination-in" });

            drawCanvas(canvas, X, Y, AlphaMasks);
            drawCanvasBlink(canvas, X, Y, AlphaMasks);
        });
    }
);

/** @type {ModularItemConfig} */
const extended = {
    Archetype: ExtendedArchetype.MODULAR,
    ChatTags: Tools.CommonChatTags(),
    DrawImages: false,
    ScriptHooks: {
        ScriptDraw: scriptDraw,
        ...afterDraw.hooks(),
    },
    ChangeWhenLocked: false,
    Modules: [
        { Name: "透明度", Key: "v", Options: [{}, {}, {}] },
        { Name: "流光", Key: "f", Options: [{}, {}] },
    ],
};

const assetStrings = {
    CN: {
        SelectBase: "配置恶堕面罩",

        Module透明度: "透明度",
        Select透明度: "设置透明度",
        Optionv0: "默认",
        Optionv1: "半透明",
        Optionv2: "几乎不透明",
        Setv0: "SourceCharacter配置DestinationCharacterAssetName为默认透明度",
        Setv1: "SourceCharacter配置DestinationCharacterAssetName为半透明",
        Setv2: "SourceCharacter配置DestinationCharacterAssetName为几乎不透明",

        Module流光: "灯光动画",
        Select流光: "设置灯光动画效果",
        Optionf0: "有灯光动画",
        Optionf1: "无灯光动画",
        Setf0: "SourceCharacter使DestinationCharacterAssetName有灯光动画效果",
        Setf1: "SourceCharacter使DestinationCharacterAssetName无灯光动画效果",
    },
    EN: {
        SelectBase: "Configure EvilFall Visor",

        Module透明度: "Opacity",
        Select透明度: "Set Opacity",
        Optionv0: "Default",
        Optionv1: "Semi-Transparent",
        Optionv2: "Nearly Opaque",
        Setv0: "SourceCharacter makes DestinationCharacter AssetName have default opacity",
        Setv1: "SourceCharacter makes DestinationCharacter AssetName have semi-transparent opacity",
        Setv2: "SourceCharacter makes DestinationCharacter AssetName have nearly opaque opacity",

        Module流光: "Light Animation",
        Select流光: "Set Light Animation Effect",
        Optionf0: "Animation",
        Optionf1: "No Animation",
        Setf0: "SourceCharacter makes DestinationCharacter AssetName have light animation effect",
        Setf1: "SourceCharacter makes DestinationCharacter AssetName have no light animation effect",
    },
};

/** @type {AddAssetWithConfigParams[2]} */
const config = { layerNames, translation, extended, assetStrings };

/** @type {AddAssetWithConfigParams[]} */
const assetN = [
    ["Mask", asset, config],
    ["ItemMouth", itemAssetBase, config],
    ["ItemMouth2", { ...itemAssetBase, Block: Type.groups(["ItemMouth"]) }, config],
    ["ItemMouth3", { ...itemAssetBase, Block: Type.groups(["ItemMouth", "ItemMouth2"]) }, config],
];

export default function () {
    AssetManager.addAssetWithConfig(assetN);
}
