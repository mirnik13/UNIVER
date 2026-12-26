using UnityEngine;
using UnityEngine.EventSystems;

public class AdvancedClickHandler : MonoBehaviour, IPointerClickHandler
{
    public int force = 100; 

    public void OnPointerClick(PointerEventData eventData)
    {
        
        ChangeColor();

        
        ApplyForce(eventData);
    }

    void ChangeColor()
    {
        float red = Random.Range(0f, 1f);
        float green = Random.Range(0f, 1f);
        float blue = Random.Range(0f, 1f);

        Color randomColor = new Color(red, green, blue);
        GetComponent<Renderer>().material.color = randomColor;
    }

    void ApplyForce(PointerEventData eventData)
    {
        
        Vector3 target = eventData.pointerPressRaycast.worldPosition;//луч

        
        Vector3 cameraPos = Camera.main.transform.position;

        
        Vector3 direction = (target - cameraPos).normalized;//1

        
        Vector3 forceVector = direction * force;

        
        GetComponent<Rigidbody>().AddForceAtPosition(forceVector, target);
    }
}