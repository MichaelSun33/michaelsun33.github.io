# Into It, selected scripts

These three scripts are copied from the Unity project (Unity 2021.3, HDRP). They need the rest of the project to run.

- `NPCController.cs` moves one NPC. It reads the shared input from the NPC's own orientation and checks collision and support before each step.
- `NPCManager.cs` passes each input to every NPC and reports whether any of them is still moving.
- `CameraFollow.cs` follows the player and can lock the camera's height for two-floor levels.
