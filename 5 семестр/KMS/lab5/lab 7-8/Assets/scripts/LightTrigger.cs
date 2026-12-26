using UnityEngine;

public class LightTrigger : MonoBehaviour
{
    
    public Light Point;

    void OnTriggerEnter(Collider other)
    {
        
        if (other.name == "player")
        {
            
            if (Point != null)
            {
                Point.enabled = true;
            }
        }
    }

    void OnTriggerExit(Collider other)
    {
        
        if (other.name == "player")
        {
            
            if (Point != null)
            {
                Point.enabled = false;
            }
        }
    }
}
