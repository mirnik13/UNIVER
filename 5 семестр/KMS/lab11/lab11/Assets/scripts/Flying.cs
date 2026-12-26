using UnityEngine;

public class Flying : MonoBehaviour
{
    public float coreSpeed = 20f; 
    public GameObject exp1;       

    void Start()
    {
        Destroy(gameObject, 5f); 
    }

    void Update()
    {
        
        transform.Translate(Vector3.forward * coreSpeed * Time.deltaTime);
    }

    void OnCollisionEnter(Collision col)
    {
        
        if (col.gameObject.tag == "goal" || col.gameObject.tag == "Player")
        {
            if (exp1) Instantiate(exp1, transform.position, transform.rotation);
            if (GetComponent<AudioSource>())
                AudioSource.PlayClipAtPoint(GetComponent<AudioSource>().clip, transform.position);

            Destroy(gameObject);
        }
    }
}