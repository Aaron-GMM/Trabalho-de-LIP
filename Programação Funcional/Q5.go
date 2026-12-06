package main

import (
	"bufio"
	"fmt"
	"math/big"
	"os"
	"strings"
)

func primeiro[A, B any](a A, _ B) A {
	return a
}

func lerLinha() string {
	return primeiro(bufio.NewReader(os.Stdin).ReadString('\n'))
}

func parseBigInt(s string) *big.Int {
	return primeiro(new(big.Int).SetString(strings.TrimSpace(s), 10))
}

func somaQuadrados(n *big.Int) *big.Int {
	if n.Sign() <= 0 {
		return big.NewInt(0)
	}
	return new(big.Int).Quo(
		new(big.Int).Mul(
			new(big.Int).Mul(n, new(big.Int).Add(n, big.NewInt(1))),
			new(big.Int).Add(new(big.Int).Mul(big.NewInt(2), n), big.NewInt(1)),
		),
		big.NewInt(6),
	)
}

func main() {
	fmt.Print(somaQuadrados(parseBigInt(lerLinha())).String())
}
