package smartcontracts

import (
	"blame/server/db/models"
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"crypto/rsa"
	"crypto/sha256"
	"crypto/x509"
	"encoding/base64"
	"encoding/json"
	"encoding/pem"
	"fmt"
	"os"
	"path/filepath"
)

type AssetToken struct {
	AssetSt models.Asset
	Hash    string
}

func (*AssetToken) init(hash string) {
}

func getPrvKey() *rsa.PrivateKey {

	dir, _ := os.Getwd()

	keyBytes, err := os.ReadFile(filepath.Join(dir, "/server/private.key"))
	if err != nil {
		fmt.Println("Error reading private key file:", err)
		return nil
	}

	// Parse the private key
	block, _ := pem.Decode(keyBytes)
	if block == nil || block.Type != "RSA PRIVATE KEY" {
		fmt.Println("Invalid private key format")
		return nil
	}

	privateKey, err := x509.ParsePKCS1PrivateKey(block.Bytes)
	if err != nil {
		fmt.Println("Error parsing private key:", err)
		return nil
	}

	return privateKey
}

var privateKey, err = rsa.GenerateKey(rand.Reader, 2048)

func (*AssetToken) Encode(asset models.Asset) string {
	secretMessage, err := json.Marshal(asset)
	if err != nil {
		panic(err)
	}

	// Generate a new AES key
	aesKey := make([]byte, 32) // 256-bit key
	_, err = rand.Read(aesKey)
	if err != nil {
		panic(err)
	}

	// Encrypt the secret message using the AES key
	block, err := aes.NewCipher(aesKey)
	if err != nil {
		panic(err)
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		panic(err)
	}
	nonce := make([]byte, gcm.NonceSize())
	_, err = rand.Read(nonce)
	if err != nil {
		panic(err)
	}
	ciphertext := gcm.Seal(nonce, nonce, secretMessage, nil)

	// Encrypt the AES key using the RSA public key
	publicKey := getPrvKey().PublicKey
	label := []byte("OAEP Encrypted")
	rng := rand.Reader
	encryptedKey, err := rsa.EncryptOAEP(sha256.New(), rng, &publicKey, aesKey, label)
	if err != nil {
		panic(err)
	}

	// Combine the encrypted AES key and the ciphertext
	finalMessage := append(encryptedKey, ciphertext...)

	// Encode the final message to a base64 string
	return base64.StdEncoding.EncodeToString(finalMessage)
}

func (at *AssetToken) Decoded(encodedToken string) (*models.Asset, error) {
	// Decode the base64 encoded string to the final message
	finalMessage, err := base64.StdEncoding.DecodeString(encodedToken)
	if err != nil {
		return nil, err
	}

	// Extract the encrypted AES key and the ciphertext
	encryptedKey := finalMessage[:256] // Assuming 2048-bit RSA key
	ciphertext := finalMessage[256:]

	// Decrypt the AES key using the RSA private key
	label := []byte("OAEP Encrypted")
	rng := rand.Reader
	aesKey, err := rsa.DecryptOAEP(sha256.New(), rng, getPrvKey(), encryptedKey, label)
	if err != nil {
		return nil, err
	}

	// Decrypt the ciphertext using the AES key
	block, err := aes.NewCipher(aesKey)
	if err != nil {
		return nil, err
	}
	gcm, err := cipher.NewGCM(block)
	if err != nil {
		return nil, err
	}
	nonceSize := gcm.NonceSize()
	nonce, ciphertext := ciphertext[:nonceSize], ciphertext[nonceSize:]
	plaintext, err := gcm.Open(nil, nonce, ciphertext, nil)
	if err != nil {
		return nil, err
	}

	// Unmarshal the plaintext JSON into an asset struct 
	var asset models.Asset
	err = json.Unmarshal(plaintext, &asset)
	if err != nil {
		return nil, err
	}

	return &asset, nil
}
