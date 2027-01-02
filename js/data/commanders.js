/*! OpLord (c) 2026 littleapp.link */
const k = (power , en , zh , cls , command , valour , wits , trait ) => ({ power, name: { en, zh }, cls, command, valour, wits, trait });
export const COMMANDERS = [
k(0, 'Sluice Marrow', '老閘', 'shieldman', 62, 58, 44, 'wall'), k(0, 'Hydra Penn', '潘水鈴', 'gunner', 48, 46, 66, 'steward'),
k(1, 'Cinder Voss', '火屑', 'mounted-gunner', 55, 68, 38, 'raider'), k(1, 'Auntie Diesel', '柴油嬸', 'gunner', 64, 45, 58, 'greedy'),
k(2, 'Red Halter', '赤韁', 'lancer', 60, 74, 36, 'vanguard'), k(2, 'Mirage Tam', '蜃樓譚', 'lancer', 46, 66, 55, 'raider'),
k(3, 'Signal Joe Pike', '訊號佬', 'gunner', 66, 50, 60, 'drillmaster'), k(3, 'Tilly Buffer', '鐵枕妹', 'spearman', 50, 56, 52, 'wall'),
k(4, 'Warden Eleven', '十一號看守', 'marksman', 58, 60, 70, 'hawkeye'), k(4, 'Pale Doyle', '白面杜', 'shieldman', 52, 52, 48, 'proud'),
k(5, 'Brine Ashby', '鹵水安', 'marksman', 45, 57, 64, 'hawkeye'), k(5, 'Mother Crystal', '晶婆婆', 'marksman', 61, 40, 72, 'drillmaster'),
k(6, 'Bolt Magnus', '螺絲大王', 'shieldman', 57, 76, 28, 'proud'), k(6, 'Tin Jenny', '鐵皮珍', 'fighter', 48, 68, 42, 'wall'),
k(7, 'Doctor Fern', '蕨大夫', 'medic', 54, 38, 74, 'steward'), k(7, 'Moss Harrow', '青苔', 'spearman', 56, 54, 50, 'drillmaster'),
k(8, 'Neon Lark', '霓虹雀', 'gunner', 50, 62, 65, 'greedy'), k(8, 'Uncle Wick', '燈芯伯', 'gunner', 63, 42, 68, 'steward'),
k(9, 'Gale Orrin', '疾風朗', 'mounted-gunner', 56, 64, 57, 'raider'), k(9, 'Barometer Sue', '晴雨素', 'marksman', 49, 48, 76, 'hawkeye'),
k(10, 'Pickaxe Dunn', '鎬頭鄧', 'sapper', 58, 70, 34, 'vanguard'), k(10, 'Lamp Haddock', '坑燈', 'fighter', 52, 60, 46, 'wall'),
k(11, 'Skipper Reed', '蘆葦船長', 'spearman', 70, 44, 54, 'drillmaster'), k(11, 'Nine Barges', '九條艇', 'spearman', 66, 50, 47, 'greedy'),
k(12, 'Silent Toll', '無聲鐘', 'spearman', 54, 78, 52, 'vanguard'), k(12, 'Sister Ash', '灰師姐', 'spearman', 50, 72, 60, 'wall'),
k(13, 'Lens Corvin', '鏡片高', 'marksman', 53, 52, 78, 'hawkeye'), k(13, 'Shard Imani', '碎玻璃', 'marksman', 47, 63, 58, 'proud'),
k(14, 'Big Clutch', '大離合', 'lancer', 59, 73, 32, 'vanguard'), k(14, 'Ma Turnpike', '收費站阿媽', 'mounted-gunner', 65, 55, 56, 'greedy'),
k(15, 'Marrow Kit', '髓仔', 'spearman', 48, 71, 58, 'raider'), k(15, 'Old Antler', '老鹿角', 'marksman', 60, 58, 62, 'hawkeye'),
k(16, 'Commodore Rust', '鏽艦長', 'gunner', 68, 52, 59, 'drillmaster'), k(16, 'Anchor Bly', '錨鏈白', 'shieldman', 51, 65, 45, 'wall'),
k(17, 'Marshal Quench', '淬火元帥', 'shieldman', 84, 78, 70, 'drillmaster'), k(17, 'Iron Vesper', '鐵晚鐘', 'lancer', 72, 86, 56, 'vanguard'),
k(17, 'Rivet Kane', '鉚釘簡', 'gunner', 74, 72, 62, 'wall'), k(17, 'The Assayer', '驗鐵官', 'marksman', 70, 70, 82, 'proud'),
];
