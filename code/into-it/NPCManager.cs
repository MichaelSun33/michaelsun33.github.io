using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class NPCManager : MonoBehaviour
{
    private NPCController[] npcControllers;

    // -------------------------------------------------------------------------------------------------------------------------------- Initialization
    void Awake()
    {
        npcControllers = GetComponentsInChildren<NPCController>();
    }

    // --------------------------------------------------------------------------------------------------------------------------------------- Updates
    void Update()
    {
        
    }

    // ---------------------------------------------------------------------------------------------------------------------------- Featured Functions
    public void Init(float moveTimeSpanVal,
        LayerMask changeableTerrainMaskVal,
        LayerMask normalTerrainMaskVal,
        Material passableMatVal,
        LayerMask switchMaskVal,
        TileController tileControllerVal,
        GameObject tempFloorVal,
        Transform tempFloorParentTransformVal,
        LayerMask tempFloorMaskVal,
        int playerLayerNum)
    {
        EnsureControllers();

        foreach (NPCController controller in npcControllers)
        {
            controller.Init(moveTimeSpanVal,
                changeableTerrainMaskVal,
                normalTerrainMaskVal + (int)Mathf.Pow(2, playerLayerNum),
                passableMatVal,
                switchMaskVal,
                tileControllerVal,
                tempFloorVal,
                tempFloorParentTransformVal,
                tempFloorMaskVal);
        }
    }

    public void Move(Directions dir)
    {
        EnsureControllers();

        foreach (NPCController controller in npcControllers)
        {
            controller.Move(dir);
        }
    }

    public bool IsAnyMoving()
    {
        EnsureControllers();

        foreach (NPCController controller in npcControllers)
        {
            if (controller.IsMoving())
            {
                return true;
            }
        }

        return false;
    }

    public void StructureNearByFloor()
    {
        EnsureControllers();

        foreach (NPCController controller in npcControllers)
        {
            controller.StructureNearByFloor();
        }
    }

    private void EnsureControllers()
    {
        if (npcControllers == null)
        {
            npcControllers = GetComponentsInChildren<NPCController>();
        }
    }
}
