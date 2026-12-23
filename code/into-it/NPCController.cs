using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public enum Directions { Forward, Backward, Rightward, Leftward, Upward, Downward }

public class NPCController : MonoBehaviour
{
    private float moveTimeSpan;
    private float moveTimer;
    private Vector3 dir;
    private Vector3 destination;
    private bool inSwitch;
    private bool isMoving;
    private Collider[] c;
    private LayerMask changeableTerrainMask;
    private LayerMask normalTerrainMask;
    private Material passableMat;
    private LayerMask switchMask;
    private TileController tileController;
    private GameObject tempFloor;
    private Transform tempFloorParentTransform;
    private LayerMask tempFloorMask;
    private BoxCollider bxcd;

    public Vector3 LogicalOccupancyPosition => isMoving ? destination : transform.position;

    // -------------------------------------------------------------------------------------------------------------------------------- Initialization
    void Awake()
    {
        moveTimer = moveTimeSpan;
        destination = transform.position;
        inSwitch = false;
        isMoving = false;
        bxcd = GetComponent<BoxCollider>();
    }

    // --------------------------------------------------------------------------------------------------------------------------------------- Updates
    void Update()
    {
        if (isMoving)
        {
            transform.position = Vector3.Lerp(transform.position, destination, 0.1f);
            moveTimer -= Time.deltaTime;
        }
        if (moveTimer < 0)
        {
            // Stop
            moveTimer = moveTimeSpan;
            isMoving = false;
            transform.position = destination;
            bxcd.center = Vector3.zero;
        }

        if (Physics.CheckBox(transform.position, new Vector3(0.1f, 0.1f, 0.1f), transform.rotation, switchMask))
        {
            if (!inSwitch)
            {
                inSwitch = tileController != null && tileController.TogglePassability();
            }
        }
        else
        {
            inSwitch = false;
        }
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
        LayerMask tempFloorMaskVal)
    {
        moveTimeSpan = moveTimeSpanVal;
        moveTimer = moveTimeSpan;
        destination = transform.position;
        inSwitch = false;
        isMoving = false;
        if (bxcd == null)
        {
            bxcd = GetComponent<BoxCollider>();
        }
        switchMask = switchMaskVal;
        changeableTerrainMask = changeableTerrainMaskVal;
        normalTerrainMask = normalTerrainMaskVal;
        passableMat = passableMatVal;
        tileController = tileControllerVal;
        tempFloor = tempFloorVal;
        tempFloorParentTransform = tempFloorParentTransformVal;
        tempFloorMask = tempFloorMaskVal;
    }

    public bool IsMoving()
    {
        return isMoving;
    }

    public void Move(Directions inputDir)
    {
        if (!isMoving)
        {
            switch (inputDir)
            {
                case Directions.Forward:
                    dir = transform.forward;
                    break;
                case Directions.Backward:
                    dir = -transform.forward;
                    break;
                case Directions.Rightward:
                    dir = transform.right;
                    break;
                case Directions.Leftward:
                    dir = -transform.right;
                    break;
                case Directions.Upward:
                    dir = transform.up;
                    break;
                case Directions.Downward:
                    dir = -transform.up;
                    break;
            }
            if (MoveCheck(dir))
            {
                destination += dir;
                moveTimer = moveTimeSpan - Time.deltaTime;
                isMoving = true;
                switch (inputDir)
                {
                    case Directions.Forward:
                        bxcd.center = Vector3.forward;
                        break;
                    case Directions.Backward:
                        bxcd.center = Vector3.back;
                        break;
                    case Directions.Rightward:
                        bxcd.center = Vector3.right;
                        break;
                    case Directions.Leftward:
                        bxcd.center = Vector3.left;
                        break;
                    case Directions.Upward:
                        bxcd.center = Vector3.up;
                        break;
                    case Directions.Downward:
                        bxcd.center = Vector3.down;
                        break;
                }
            }
        }
    }

    private bool MoveCheck(Vector3 dir)
    {
        if (Physics.Raycast(transform.position, dir, 1f, normalTerrainMask))
        {
            return false;
        }
        else
        {
            if (Physics.CheckBox(transform.position, new Vector3(0.1f, 0.1f, 0.1f), transform.rotation, changeableTerrainMask))  // In changeable tile
            {
                c = Physics.OverlapBox(transform.position, new Vector3(0.1f, 0.1f, 0.1f), transform.rotation, changeableTerrainMask);
                if (c.Length > 0 && !c[0].gameObject.GetComponent<MeshRenderer>().material.name.Contains(passableMat.name))
                {
                    return false;
                }
                c = Physics.OverlapBox(transform.position + dir, new Vector3(0.1f, 0.1f, 0.1f), transform.rotation, changeableTerrainMask);
                if (c.Length > 0 && c[0].gameObject.GetComponent<MeshRenderer>().material.name.Contains(passableMat.name))
                {
                    return true;
                }
                // Leaving changeable tile
                // Check floor
                else if (Physics.CheckBox(transform.position + dir + Vector3.down, new Vector3(0.1f, 0.1f, 0.1f), transform.rotation, normalTerrainMask))
                {
                    return true;
                }
                else
                {
                    // Check floor
                    c = Physics.OverlapBox(transform.position + dir + Vector3.down, new Vector3(0.1f, 0.1f, 0.1f), transform.rotation, changeableTerrainMask);
                    if (c.Length > 0 && !c[0].gameObject.GetComponent<MeshRenderer>().material.name.Contains(passableMat.name))
                    {
                        return true;
                    }
                    return false;
                }
            }
            else  // not in changeable tile
            {
                c = Physics.OverlapBox(transform.position + dir, new Vector3(0.1f, 0.1f, 0.1f), transform.rotation, changeableTerrainMask);
                if (c.Length > 0)  // Changeable tile on the way
                {
                    if (c[0].gameObject.GetComponent<MeshRenderer>().material.name.Contains(passableMat.name))
                    {
                        return true;
                    }
                    else
                    {
                        return false;
                    }
                }
                c = Physics.OverlapBox(transform.position + dir + Vector3.down, new Vector3(0.1f, 0.1f, 0.1f), transform.rotation, changeableTerrainMask);
                if (c.Length > 0 && !c[0].gameObject.GetComponent<MeshRenderer>().material.name.Contains(passableMat.name))
                {
                    return true;
                }
                return Physics.CheckBox(transform.position + dir + Vector3.down, new Vector3(0.1f, 0.1f, 0.1f), transform.rotation, normalTerrainMask);
                //return true;
            }
        }
    }

    public void StructureNearByFloor()
    {
        StructureNearByFloor(transform.position, transform.position);
    }

    public void StructureNearByFloor(Vector3 pos, Vector3 prevPos)
    {
        foreach (Vector3 tempDir in new Vector3[] { Vector3.forward, Vector3.right, Vector3.back, Vector3.left })
        {
            if (!Physics.CheckBox(pos + tempDir, new Vector3(0.1f, 0.1f, 0.1f), transform.rotation, normalTerrainMask + changeableTerrainMask) &&
                Physics.CheckBox(pos + tempDir + Vector3.down, new Vector3(0.1f, 0.1f, 0.1f), transform.rotation, normalTerrainMask) &&
                !Physics.CheckBox(pos + tempDir + Vector3.down, new Vector3(0.1f, 0.1f, 0.1f), transform.rotation, tempFloorMask)
                )
            {
                GameObject obj = Instantiate(tempFloor, tempFloorParentTransform);
                obj.transform.position = pos + tempDir + Vector3.down;
            }

            if (prevPos != pos + tempDir)
            {
                // Passable changeable tile on the dir
                c = Physics.OverlapBox(pos + tempDir, new Vector3(0.1f, 0.1f, 0.1f), transform.rotation, changeableTerrainMask);
                if (c.Length > 0 && c[0].gameObject.GetComponent<MeshRenderer>().material.name.Contains(passableMat.name))
                {
                    StructureNearByFloor(pos + tempDir, pos);
                }
            }
        }
    }
}
