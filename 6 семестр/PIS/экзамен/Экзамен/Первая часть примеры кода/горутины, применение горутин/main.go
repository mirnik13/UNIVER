package main

import (
	"fmt"
	"sync"
	"time"
)

func worker(id int, wg *sync.WaitGroup) {
	defer wg.Done()

	fmt.Printf("Воркер %d начал работу без мьютекса\n", id)
	time.Sleep(time.Second)
	fmt.Printf("Воркер %d закончил работу без мьютекса\n", id)
}

func worker_mutex(id int, wg *sync.WaitGroup, mt *sync.Mutex) {
	defer wg.Done()
	mt.Lock()
	defer mt.Unlock()

	fmt.Printf("Воркер %d начал работу с мьютексом\n", id)
	time.Sleep(time.Second)
	fmt.Printf("Воркер %d закончил работу с мьютексом\n", id)
}

func main() {
	var wg sync.WaitGroup
	var mt sync.Mutex

	for i := 1; i <= 3; i++ {
		wg.Add(1)
		go worker(i, &wg)
	}

	for i := 1; i <= 3; i++ {
		wg.Add(1)
		go worker_mutex(i, &wg, &mt)
	}

	wg.Wait()
}
