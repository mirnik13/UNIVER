using UnityEngine;


public class GateController : MonoBehaviour
{
    
    public GameObject rotatingObject; 
    public float rotationSpeed = 30f;
    public float flightSpeed = 2f;


    public Transform leftDoor;
    public Transform rightDoor;
    public Vector3 openPositionOffset = new Vector3(2f, 0, 0); 

    
    private bool isRobotInside = false; 
    private Vector3 initialRotatingObjectPos;
    private Vector3 leftDoor_ClosedPos;
    private Vector3 rightDoor_ClosedPos;
    private Vector3 leftDoor_OpenPos;
    private Vector3 rightDoor_OpenPos;

    void Start()
    {
        
        if (rotatingObject != null)
        {
            initialRotatingObjectPos = rotatingObject.transform.position;
        }

        
        
        if (leftDoor != null)
        {
            leftDoor_ClosedPos = leftDoor.position;
            leftDoor_OpenPos = leftDoor_ClosedPos - openPositionOffset;
        }
        if (rightDoor != null)
        {
            rightDoor_ClosedPos = rightDoor.position;
            rightDoor_OpenPos = rightDoor_ClosedPos + openPositionOffset;
        }
    }

    void Update()
    {
        
        
        if (isRobotInside && rotatingObject != null)
        {
            rotatingObject.transform.Rotate(Vector3.up, rotationSpeed * Time.deltaTime);
            rotatingObject.transform.Translate(Vector3.forward * flightSpeed * Time.deltaTime, Space.World);
        }
    }

    
    void OnTriggerEnter(Collider other)
    {
        
        if (other.name == "player")
        {

            if (leftDoor != null) leftDoor.position = leftDoor_OpenPos;
            if (rightDoor != null) rightDoor.position = rightDoor_OpenPos;
        }
        
        if (other.name == "robot")
        {
            isRobotInside = true;
        }
    }

    
    void OnTriggerExit(Collider other)
    {
        
        if (other.name == "player")
        {
            
            if (leftDoor != null) leftDoor.position = leftDoor_ClosedPos;
            if (rightDoor != null) rightDoor.position = rightDoor_ClosedPos;
        }
        
        if (other.name == "robot")
        {
            isRobotInside = false;
            
            if (rotatingObject != null)
            {
                rotatingObject.transform.position = initialRotatingObjectPos;
            }
        }
    }
}