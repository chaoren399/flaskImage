// static/js/main.js
document.addEventListener('DOMContentLoaded', function() {
    // 获取元素
    const editor = document.getElementById('editor');
    const imageBtn = document.getElementById('imageBtn');
    const imageModal = document.getElementById('imageModal');
    const closeButtons = document.querySelectorAll('.close');
    const selectImageBtn = document.getElementById('selectImageBtn');
    const imageInput = document.getElementById('imageInput');
    const uploadArea = document.getElementById('uploadArea');
    const uploadProgress = document.getElementById('uploadProgress');
    const uploadResult = document.getElementById('uploadResult');

    // 打开图片上传模态框
    imageBtn.addEventListener('click', function() {
        imageModal.style.display = 'block';
    });

    // 关闭模态框
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });

    // 点击模态框外部关闭
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });

    // 选择图片文件
    selectImageBtn.addEventListener('click', function() {
        imageInput.click();
    });

    // 拖拽上传
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.style.borderColor = '#007bff';
    });

    uploadArea.addEventListener('dragleave', function() {
        this.style.borderColor = '#ddd';
    });

    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        this.style.borderColor = '#ddd';

        if (e.dataTransfer.files.length) {
            imageInput.files = e.dataTransfer.files;
            uploadImage();
        }
    });

    // 文件选择后上传
    imageInput.addEventListener('change', function() {
        if (this.files.length) {
            uploadImage();
        }
    });

    // 上传图片函数
    function uploadImage() {
        const file = imageInput.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file);

        // 显示进度条
        uploadProgress.style.display = 'block';
        uploadResult.innerHTML = '';

        // 模拟进度条
        let progress = 0;
        const interval = setInterval(() => {
            progress += 10;
            document.querySelector('.progress-bar').style.width = progress + '%';
            if (progress >= 90) {
                clearInterval(interval);
            }
        }, 100);

        // 发送请求
        fetch('/upload', {
            method: 'POST',
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            clearInterval(interval);
            document.querySelector('.progress-bar').style.width = '100%';

            if (data.url) {
                // 插入图片到编辑器
                const img = document.createElement('img');
                img.src = data.url;
                img.style.maxWidth = '100%';
                editor.appendChild(img);
                editor.appendChild(document.createElement('br'));

                // 关闭模态框
                setTimeout(() => {
                    imageModal.style.display = 'none';
                    uploadProgress.style.display = 'none';
                }, 500);
            } else {
                uploadResult.innerHTML = '<p style="color: red;">上传失败: ' + (data.error || '未知错误') + '</p>';
                uploadProgress.style.display = 'none';
            }
        })
        .catch(error => {
            clearInterval(interval);
            uploadResult.innerHTML = '<p style="color: red;">上传失败: ' + error.message + '</p>';
            uploadProgress.style.display = 'none';
        });
    }

    // 编辑器工具栏功能
    document.getElementById('boldBtn').addEventListener('click', () => {
        document.execCommand('bold', false, null);
    });

    document.getElementById('italicBtn').addEventListener('click', () => {
        document.execCommand('italic', false, null);
    });

    document.getElementById('underlineBtn').addEventListener('click', () => {
        document.execCommand('underline', false, null);
    });

    document.getElementById('headingBtn').addEventListener('click', () => {
        document.execCommand('formatBlock', false, 'h1');
    });

    // 保存和清空功能
    document.getElementById('saveContentBtn').addEventListener('click', function() {
        localStorage.setItem('editorContent', editor.innerHTML);
        localStorage.setItem('editorTitle', document.getElementById('titleInput').value);
        document.getElementById('saveModal').style.display = 'block';
    });

    document.getElementById('clearBtn').addEventListener('click', function() {
        if (confirm('确定要清空所有内容吗？')) {
            editor.innerHTML = '';
            document.getElementById('titleInput').value = '';
        }
    });

    document.getElementById('closeSaveModal').addEventListener('click', function() {
        document.getElementById('saveModal').style.display = 'none';
    });

    // 加载保存的内容
    document.getElementById('loadBtn').addEventListener('click', function() {
        const savedContent = localStorage.getItem('editorContent');
        const savedTitle = localStorage.getItem('editorTitle');

        if (savedContent) {
            editor.innerHTML = savedContent;
        }

        if (savedTitle) {
            document.getElementById('titleInput').value = savedTitle;
        }
    });
});
