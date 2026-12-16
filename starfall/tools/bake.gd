extends SceneTree
func _initialize():
	run.call_deferred()

func run():
	var rack = load("res://src/sound.gd").new()
	root.add_child(rack)
	var folder = "res://tools/web/sound/"
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path(folder))
	for k in rack.clips:
		rack.clips[k].save_to_wav(folder+k+".wav")
	rack.free()
	quit()
