class_name Data
extends RefCounted
## Tuning numbers and tables kept out of the big scripts so they are easy to change.

const METEOR_CAP := 8            # meteors per cast at the start (cards add more)
const ACT_LEN := 10              # waves per act
const COUNT_BASE := 6.0          # monsters in wave 1
const COUNT_GROW := 1.15         # monsters x per wave inside the game (cap below)
const MAX_ALIVE := 120
static func wave_secs(w: int) -> float:
	return minf(45.0, 12.0 + 3.0 * float(w))  # spawn time per wave: 15 s at wave 1 ... 45 s from wave 11
# XP needed per level (Lv1..59), tuned so Lv10 ~ wave 10, Lv30 ~ wave 40, Lv60 ~ wave 100 (12-13 longer-stage design)
const XP_NEED := [6,9,13,18,27,39,57,83,121,176,210,252,302,362,433,519,621,744,892,1068,1279,1532,1835,2198,2633,3154,3777,4524,5419,6491,6492,6492,6493,6494,6494,6495,6495,6496,6497,6497,6498,6499,6499,6500,6501,6501,6502,6503,6503,6504,6505,6505,6506,6507,6507,6508,6508,6509,6510]
const HP_ACT_STEP := 12.0       # monster HP x per act (big jump)
const HP_WAVE_GROW := 1.18      # monster HP x per wave inside an act
const COMBO_WINDOW := 2.0        # monk: seconds before the combo drops
const RAGE_DECAY := 1.0          # knight: rage lost per second
const CARD_POW := 15
const EARLY_BONUS := 0.8        # extra damage in wave 1 that fades out by about wave 15             # numeric card size, percent
const CHANGE_WAVE := 20          # class change opens after act 2
const PROMOTE_WAVE := 25

# variant cards: change how a skill looks/behaves (3 per class)
const VARIANTS := {
	"knight": [
		{"id": "k_flame", "name": "Flame Charge", "desc": "Crasher leaves a burning ring for 3 seconds."},
		{"id": "k_pull", "name": "Iron Hook", "desc": "War Cry pulls monsters in instead of pushing them."},
		{"id": "k_auto", "name": "Rage Burst", "desc": "At full rage, Crasher fires by itself."},
	],
	"monk": [
		{"id": "m_blast", "name": "Blast Finisher", "desc": "The last Chain Kick hit explodes."},
		{"id": "m_wide", "name": "Twin Dragons", "desc": "Dragon Qi also erupts on both sides."},
		{"id": "m_keep", "name": "Iron Rhythm", "desc": "Combo drops by half instead of resetting."},
	],
	"ranger": [
		{"id": "r_reset", "name": "Predator", "desc": "Executing a mark resets Execute's cooldown."},
		{"id": "r_venom", "name": "Venom Clones", "desc": "Shadow clone hits mark monsters."},
		{"id": "r_smoke", "name": "Shadow Haste", "desc": "Vanish grants 4 seconds of fast attacks."},
	],
	"cleric": [
		{"id": "c_wave", "name": "Resonance", "desc": "Swapping songs sends out a huge sound wave."},
		{"id": "c_heal", "name": "Healing Prayer", "desc": "Prayer also heals you."},
		{"id": "c_bounce", "name": "Bouncing Notes", "desc": "Notes pierce through monsters."},
	],
	"wizard": [
		{"id": "w_fire", "name": "Sea of Fire", "desc": "Meteors leave a burning field."},
		{"id": "w_long", "name": "Deep Curse", "desc": "Curse lasts 15 seconds."},
		{"id": "w_cap", "name": "Meteor Shower", "desc": "+4 meteors per cast (stacks up to 3 times)."},
	],
	"bowman": [
		{"id": "b_rico", "name": "Ricochet", "desc": "Piercing arrows split into 2 shards at their last hit."},
		{"id": "b_ice", "name": "Frost Rain", "desc": "Arrow Rain freezes monsters."},
		{"id": "b_rapid", "name": "Tailwind", "desc": "Gale Step grants 3 seconds of fast shots."},
	],
}

# acts: 10 waves each. terrain effect + what is new
const ACTS := [
	{"name": "Stone Keep", "fx": "none", "new": "Slimes, bats, spiders, ogres"},
	{"name": "Mossy Forest", "fx": "swift", "new": "Snipers join. Monsters move 12% faster."},
	{"name": "Scorched Desert", "fx": "heat", "new": "Bombers join. Cooldowns 15% slower."},
	{"name": "Frozen Plains", "fx": "ice", "new": "Splitters appear. You move 12% slower."},
	{"name": "Lava Hell", "fx": "lava", "new": "Shielded monsters. Lava erupts now and then."},
]
const ACT_BOSS := ["Grimhorn the Ravager", "Vael Stormcaller", "Morgath Ironjaw", "Seraphine the Hollow", "Ashmaw Devourer"]

# equipment sets (epic): 3 pieces change a skill's shape
const SETS := {
	"ember": {"name": "Ember Set", "desc": "3 pieces: every skill leaves a burning field.", "pieces": ["Ember Gloves", "Ember Boots", "Ember Helm"]},
	"frost": {"name": "Frost Set", "desc": "3 pieces: every skill freezes monsters it hits.", "pieces": ["Frost Gloves", "Frost Boots", "Frost Helm"]},
	"storm": {"name": "Storm Set", "desc": "3 pieces: every skill calls chain lightning.", "pieces": ["Storm Gloves", "Storm Boots", "Storm Helm"]},
}
const LEGEND_DESC := "Legendary: every skill drops 3 small meteors on random monsters."
