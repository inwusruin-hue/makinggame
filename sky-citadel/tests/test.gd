extends SceneTree

const Battle := preload("res://src/battle.gd")
var failed := 0
var checks := 0

func _initialize() -> void:
	run.call_deferred()

func check(ok: bool, label: String) -> void:
	checks += 1
	if not ok:
		failed += 1
		push_error(label)

func opening() -> void:
	var b := Battle.new()
	b.advance(0.2)
	check(b.elapsed==0 and b.enemies.size()==51,"waiting for input, giant + 50")
	b.start()
	var expansion := false
	var stopped := false
	var secondary := false
	for i in 360:
		b.advance(Battle.STEP)
		if b.impacts==0 and not b.flares.is_empty() and b.flares[0].age>0.1:
			expansion = b.fields.is_empty()
		if b.freeze>0 and b.trauma>0 and b.blaze>0 and not b.numbers.is_empty():
			stopped = true
		if not b.echoes.is_empty(): secondary = true
	check(expansion and stopped,"pre-impact growth, hit stop, shake, flash and text")
	check(b.giant_hits==1 and b.collisions>0 and secondary,"giant caused collision explosions")
	check(b.kills==51 and b.peak==51 and b.coins==58,"opening counted exactly once")
	check(not b.fields.is_empty(),"fire persists after blast")
	var previous := -1
	for k in ["cast","strike","boom","debris"]:
		var at := b.sounds.find(k)
		check(at>previous,"audio event "+k)
		previous = at

func contacts() -> void:
	var b := Battle.new()
	b.enemies.clear()
	b.spawn(Vector2(551,350),0)
	b.spawn(Vector2(640,350),0)
	b.spawn(Vector2(640,470),0)
	b.damage(b.enemies[0],45,Vector2.RIGHT,600,false)
	b.move_enemies(Battle.STEP)
	check(b.collisions==0 and b.enemies[1].hp==38,"no damage at a distance")
	for i in 14: b.move_enemies(Battle.STEP)
	check(b.collisions==1 and b.enemies[1].launched,"flight transfers lethal damage")
	check(b.enemies[2].hp==38,"unrelated body unharmed")
	b.fields.append({"p":Vector2(640,470),"r":44.0,"life":2.35,"tick":0.22})
	for i in 30: b.fly(Battle.STEP)
	check(b.enemies[2].hp==23,"fire ticks without burst")
	for i in 270: b.fly(Battle.STEP)
	check(b.enemies[2].launched and b.fields.is_empty(),"fire expires")

func playthrough(index: int, fps: int, delay: float) -> void:
	var b := Battle.new()
	b.start()
	var offered := false
	for i in 30*fps:
		b.advance(1.0/fps)
		if b.mode==Battle.CHEST:
			offered = true
			if index>=0 and b.choice_time>=delay:
				b.choose(index)
				b.choose((index+1)%3)
	check(offered and b.perk==(2 if index<0 else index),"reward once")
	check(b.picked_at>=7 and b.picked_at<11.1,"reward within window")
	check(b.mode==Battle.OVER and b.elapsed==30.0,"30 second end")
	check(b.tower_hp==0 and b.hp>0 and b.destroyed_at>0,"AUTO victory")
	check(b.gates.size()==8,"all approaches")
	print("perk=",index," fps=",fps," tower=",snappedf(b.destroyed_at,0.01)," kills=",b.kills," peak=",b.peak," hp=",b.hp)

func key(scene, code: int) -> void:
	var event := InputEventKey.new()
	event.keycode = code
	event.pressed = true
	scene._input(event)

func run() -> void:
	opening()
	contacts()
	for i in 3:
		playthrough(i,60,3.95)
		playthrough(i,30,0.0)
	playthrough(-1,60,0.0)
	var scene = load("res://main.tscn").instantiate()
	root.add_child(scene)
	scene.set_process(false)
	await process_frame
	for k in ["cast","strike","boom","debris"]:
		check(scene.synth.clips[k].data.size()>1024,"audio buffer "+k)
	key(scene,KEY_V)
	key(scene,KEY_M)
	key(scene,KEY_F)
	check(not scene.b.auto and scene.synth.muted and not scene.motion,"settings")
	key(scene,KEY_SPACE)
	key(scene,KEY_P)
	scene._process(0.2)
	check(scene.paused and scene.b.elapsed==0,"pause")
	key(scene,KEY_P)
	for i in 10: scene._process(0.1)
	scene.queue_redraw()
	await process_frame
	check(scene.b.launches==1,"opening cast")
	scene.press(scene.b.mage+Vector2(0,-140))
	scene.release()
	for i in 22: scene._process(0.1)
	check(scene.b.aim.y< -0.99 and scene.b.launches==2,"short click buffered")
	scene.b.movement = Vector2.DOWN
	scene.b.advance(0.1)
	check(scene.b.mage.y>Battle.HOME.y,"movement")
	for i in 40: scene._process(0.1)
	await process_frame
	check(scene.b.mode==Battle.CHEST,"chest visible")
	scene.press(scene.reward_box(1).get_center())
	scene._process(0.02)
	check(scene.b.perk==1 and scene.b.shots.size()==3,"split reward")
	for i in 160: scene._process(0.15)
	await process_frame
	check(scene.b.mode==Battle.OVER and scene.b.hp==0,"manual loss if idle")
	key(scene,KEY_R)
	check(scene.b.mode==Battle.READY and not scene.b.auto and scene.b.kills==0,"reset preserves settings")
	scene.free()
	print("checks=",checks," failed=",failed)
	quit(1 if failed else 0)
