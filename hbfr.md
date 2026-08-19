Ran command: `cd ..`

Haan! `scp` (Secure Copy Protocol) command ka basic syntax yeh hota hai:

### Local → Remote (Upload)
```bash
scp /path/to/local/file username@remote_host:/path/to/remote/directory
```

### Remote → Local (Download)
```bash
scp username@remote_host:/path/to/remote/file /path/to/local/directory
```

### Common Options
| Flag | Purpose |
|------|---------|
| `-i` | Private key specify karne ke liye (e.g., `.pem` file) |
| `-r` | Recursively copy (poora folder copy karne ke liye) |
| `-P` | Custom port specify karna ho toh |

### Examples
```bash
# EC2 pe file upload karna
scp -i ~/.ssh/my-key.pem ./app.tar.gz ubuntu@13.232.x.x:/home/ubuntu/

# EC2 se file download karna
scp -i ~/.ssh/my-key.pem ubuntu@13.232.x.x:/home/ubuntu/logs.txt ./

# Poora folder copy karna
scp -r -i ~/.ssh/my-key.pem ./my-project ubuntu@13.232.x.x:/home/ubuntu/
```

Kya aap apne AWS EC2 instance pe kuch file transfer karna chahte ho? Agar haan toh bata do, command likh dunga. 🙂