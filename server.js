const express = require('express');
const app = express();
const port = 3000;
const path = require('path');
const multer = require('multer');

// Módulo do sistema de arquivos
const fs = require('fs');
// Função para criar o diretório de uploads se não existir
const createUploadsDirectory = (dir) => {
    if (!fs.existsSync(dir)){
        fs.mkdirSync(dir,{recursive: true});
        console.log(`Diretório ${dir} criado com sucesso.`);
    }
}
// Filtro para aceitar apenas arquivos JPEG e PNG
const fileFilter = (req, file, cb) => {
    if(file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
        cb(null, true);
    } else {
        cb(new Error('Apenas arquivos JPEG e PNG são permitidos'), false);
    }
}

// Tamanho máximo do arquivo em bytes
const max_file_size = 5 * 1024 * 1024; // 5MB

app.get('/', (req,res) => {
    res.send(('Servidor de upload funcionando'));
});
app.listen(port, ()=> {
    console.log(`Servidor esta rodando na porta: ${port}`);
});

// Configuração do armazenamento
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'upload/';
        createUploadsDirectory(uploadDir)
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// Configuração do multer
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: max_file_size,
        files: 1
    }
})

// Rota para upload de arquivo 
app.post('/upload', (req, res) => {
    // 'meuArquivo' é o nome do campo no formulário
    upload.single('meuArquivo')(req, res, function (err) {
        // Erro do multer
        if (err instanceof multer.MulterError) {
            // Limite de tamanho excedido
            return res.status(400).send({ 
                message: `Erro do multer: ${err.code}.`,
                detail: `Verifique se o arquivo não excede o tamanho.`
            });
        }
        // Erro desconhecido
        if (err) {
            return res.status(400).send({ 
                message: err.message
            });
        }
        // Nenhum arquivo enviado
        if (!req.file) {
            return res.status(400).send({ 
                message: 'Nenhum arquivo foi enviado.'
            });
        }
        // Sucesso
        res.send(`Arquivo ${req.file.filename} enviado com sucesso!`);
    });
});