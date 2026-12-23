using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class CameraFollow : MonoBehaviour
{
    [SerializeField] private Transform target;
    [SerializeField] private Vector3 offset;
    [SerializeField] private bool lockWorldY;

    private float fixedWorldY;

    // -------------------------------------------------------------------------------------------------------------------------------- Initialization
    void Awake()
    {
        fixedWorldY = transform.position.y;
    }

    // --------------------------------------------------------------------------------------------------------------------------------------- Updates
    void Update()
    {
        if (target == null)
        {
            return;
        }

        Vector3 desiredPosition = target.position + offset;
        if (lockWorldY)
        {
            desiredPosition.y = fixedWorldY;
        }

        transform.position = Vector3.Lerp(transform.position, desiredPosition, 0.01f);
    }

    // ---------------------------------------------------------------------------------------------------------------------------- Featured Functions
}
