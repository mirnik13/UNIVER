using System.Collections;
using UnityEngine;

public class Bot : MonoBehaviour
{
   
    public float movespeed = 5.0f;       
    public float rotspeedtank = 2.0f;    
    public float rotspeedbash = 5.0f;    


    public Transform bash;               
    public Transform stvol;              
    public GameObject core;              

    
    private bool canshoot = true;//задержка
    public int life = 3;

    private void OnTriggerStay(Collider other)
    {
        if (other.tag == "Player")
        {
            
            Vector3 relativePos = other.transform.position - transform.position;
            float distance = relativePos.magnitude; 
           

           
            Quaternion lookRot = Quaternion.LookRotation(relativePos) * Quaternion.Euler(0, 90, 0);
          
            bash.rotation = Quaternion.Slerp(bash.rotation, lookRot, Time.deltaTime * rotspeedbash);

           
            RaycastHit hit;
            
            Vector3 shootDir = bash.TransformDirection(Vector3.forward);
            // направление стрельбы
            
            Debug.DrawRay(bash.position, shootDir * 50, Color.red);
            
            if (Physics.Raycast(bash.position, shootDir, out hit))
            {
                if (hit.transform.tag == "Player" && canshoot)
                {
                    StartCoroutine(BotShoot());
                }
            }

           
            if (distance < 20)
            {
              
                Vector3 targetPos = new Vector3(other.transform.position.x, transform.position.y, other.transform.position.z);
               
                Quaternion targetRot = Quaternion.LookRotation(targetPos - transform.position);
               
                transform.rotation = Quaternion.Slerp(transform.rotation, targetRot, Time.deltaTime * rotspeedtank);

              
                if (Quaternion.Angle(transform.rotation, targetRot) < 20f)
                {
                    
                    transform.position = Vector3.MoveTowards(transform.position, targetPos, Time.deltaTime * movespeed);
                }
            }
        }
    }
   
    private void OnCollisionEnter(Collision collision)
    {
       
        if (collision.transform.tag == "core")
        {
            if (--life < 1) Destroy(gameObject);
        }
    }
 
    IEnumerator BotShoot()
    {
        canshoot = false;

       
        Vector3 spawnPos = stvol.position + stvol.forward * 2.0f;

       
        Instantiate(core, spawnPos, stvol.rotation);
       
        yield return new WaitForSeconds(3f);
        canshoot = true;
    }
}