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
	return primeiro(new(big.Int).SetString(s, 10))
}

func combinarPositivo(n *big.Int, resto *big.Int) *big.Int {
	if n.Sign() > 0 {
		return new(big.Int).Mul(n, resto)
	}
	return resto
}

func produtoPositivos(tokens []string) *big.Int {
	if len(tokens) == 0 {
		return big.NewInt(1)
	}
	return combinarPositivo(parseBigInt(tokens[0]), produtoPositivos(tokens[1:]))
}

func main() {
	fmt.Print(produtoPositivos(strings.Fields(lerLinha())).String())
}
