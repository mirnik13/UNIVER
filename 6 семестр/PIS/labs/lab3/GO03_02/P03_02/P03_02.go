package P03_02

import (
	"fmt"
)

type Stats struct {
	GetCounter  int
	PostCounter int
}

func (s *Stats) PlusGet() {
	s.GetCounter++
}
func (s *Stats) PlusPost() {
	s.PostCounter++
}

func (s *Stats) GenStr() string {
	return fmt.Sprintf("Гет-запросов- %d, Пост-запросов- %d", s.GetCounter, s.PostCounter)
}
