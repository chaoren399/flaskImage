// 全局变量
let currentImage = null;

// DOM元素
const editor = document.getElementById('editor');
const titleInput = document.getElementById('titleInput');
const imageModal = document.getElementById('imageModal');
const saveModal = document.getElementById('saveModal');
const loadModal = document.getElementById('loadModal');

// 工具栏按钮
const boldBtn = document.getElementById('boldBtn');
const italicBtn = document.getElementById('italicBtn');
const underlineBtn = document.getElementById('underlineBtn');
const headingBtn = document.getElementById('headingBtn');
const linkBtn = document.getElementById('linkBtn');
const imageBtn = document.getElementById('imageBtn');
const saveBtn = document.getElementById('saveBtn');
const loadBtn = document.getElementById('loadBtn');

// 模态框关闭按钮
const closeButtons = document.querySelectorAll('.close');

// 上传相关元素
const uploadArea = document.getElementById('uploadArea');
const imageInput = document.getElementById('imageInput');
const selectImageBtn = document.getElementById('selectImageBtn');
const uploadProgress = document.getElementById('uploadProgress');
const uploadResult = document.getElementById('uploadResult');

// 动作按钮
const saveContentBtn = document.getElementById('saveContentBtn');
const clearBtn = document.getElementById('clearBtn');
const closeSaveModal = document.getElementById('closeSaveModal');

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    // 设置编辑器占位符
    editor.setAttribute('placeholder', '开始编辑您的内容...');

    // 绑定事件监听器
    bindEventListeners();
});

// 绑定事件监听器
function bindEventListeners() {
    // 工具栏按钮事件
    boldBtn.addEventListener('click', () => formatText('bold'));
    italicBtn.addEventListener('click', () => formatText('italic'));
    underlineBtn.addEventListener('click', () => formatText('underline'));
    headingBtn.addEventListener('click', () => formatText('formatBlock', '<h1>'));
    linkBtn.addEventListener('click', insertLink);
    imageBtn.addEventListener('click', openImageModal);
    saveBtn.addEventListener('click', openSaveModal);
    loadBtn.addEventListener('click', openLoadModal);

    // 模态框关闭事件
    closeButtons.forEach(button => {
        button.addEventListener('click', closeAllModals);
    });

    // 点击模态框外部关闭
    window.addEventListener('click', function(event) {
        if (event.target === imageModal) imageModal.style.display = 'none';
        if (event.target === saveModal) saveModal.style.display = 'none';
        if (event.target === loadModal) loadModal.style.display = 'none';
    });

    // 图片上传事件
    uploadArea.addEventListener('click', () => imageInput.click());
    selectImageBtn.addEventListener('click', () => imageInput.click());
    imageInput.addEventListener('change', handleImageUpload);

    // 拖拽上传
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('drop', handleDrop);

    // 动作按钮事件
    saveContentBtn.addEventListener('click', saveContent);
    clearBtn.addEventListener('click', clearContent);
    closeSaveModal.addEventListener('click', () => saveModal.style.display = 'none');
}

// 格式化文本
function formatText(command, value = null) {
    document.execCommand(command, false, value);
    editor.focus();
}

// 插入链接
function insertLink() {
    const url = prompt('请输入链接地址:');
    if (url) {
        document.execCommand('createLink', false, url);
    }
    editor.focus();
}

// 打开图片模态框
function openImageModal() {
    imageModal.style.display = 'block';
    resetUploadArea();
}

// 打开保存模态框
function openSaveModal() {
    saveModal.style.display = 'block';
}

// 打开加载模态框
function openLoadModal() {
    loadModal.style.display = 'block';
    loadContentList();
}

// 关闭所有模态框
function closeAllModals() {
    imageModal.style.display = 'none';
    saveModal.style.display = 'none';
    loadModal.style.display = 'none';
}

// 处理拖拽事件
function handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    uploadArea.style.borderColor = '#007bff';
    uploadArea.style.backgroundColor = '#f8f9fa';
}

// 处理文件拖放
function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    uploadArea.style.borderColor = '#ddd';
    uploadArea.style.backgroundColor = '';

    const files = e.dataTransfer.files;
    if (files.length) {
        imageInput.files = files;
        handleImageUpload();
    }
}

// 处理图片上传
function handleImageUpload() {
    const file = imageInput.files[0];
    if (!file) return;

    // 验证文件类型
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/bmp'];
    if (!allowedTypes.includes(file.type)) {
        showUploadResult('不支持的文件类型，请上传图片文件', 'error');
        return;
    }

    // 验证文件大小 (16MB)
    if (file.size > 16 * 1024 * 1024) {
        showUploadResult('文件大小不能超过16MB', 'error');
        return;
    }

    // 创建FormData对象
    const formData = new FormData();
    formData.append('image', file);

    // 显示上传进度
    uploadProgress.style.display = 'block';
    uploadResult.innerHTML = '';

    // 发送上传请求
    const xhr = new XMLHttpRequest();

    // 上传进度
    xhr.upload.addEventListener('progress', function(e) {
        if (e.lengthComputable) {
            const percentComplete = (e.loaded / e.total) * 100;
            document.querySelector('.progress-bar').style.width = percentComplete + '%';
        }
    });

    // 上传完成
    xhr.addEventListener('load', function() {
        uploadProgress.style.display = 'none';

        if (xhr.status === 200) {
            const response = JSON.parse(xhr.responseText);
            if (response.success) {
                // 插入图片到编辑器
                insertImageToEditor(response.url);
                showUploadResult('图片上传成功！', 'success');

                // 3秒后自动关闭模态框
                setTimeout(() => {
                    imageModal.style.display = 'none';
                }, 3000);
            } else {
                showUploadResult(response.error || '上传失败', 'error');
            }
        } else {
            showUploadResult('上传失败，请重试', 'error');
        }
    });

    // 上传错误
    xhr.addEventListener('error', function() {
        uploadProgress.style.display = 'none';
        showUploadResult('网络错误，请检查连接', 'error');
    });

    xhr.open('POST', '/upload');
    xhr.send(formData);
}

// 插入图片到编辑器
function insertImageToEditor(imageUrl) {
    const img = document.createElement('img');
    img.src = imageUrl;
    img.alt = '上传的图片';
    img.style.maxWidth = '100%';
    img.style.height = 'auto';

    // 在光标位置插入图片
    const selection = window.getSelection();
    if (selection.rangeCount) {
        const range = selection.getRangeAt(0);
        range.deleteContents();
        range.insertNode(img);

        // 移动光标到图片后面
        range.setStartAfter(img);
        range.setEndAfter(img);
        selection.removeAllRanges();
        selection.addRange(range);
    } else {
        // 如果没有选区，直接添加到编辑器末尾
        editor.appendChild(img);
        editor.appendChild(document.createElement('br'));
    }

    editor.focus();
}

// 显示上传结果
function showUploadResult(message, type) {
    uploadResult.innerHTML = `<div class="${type}">${message}</div>`;
}

// 重置上传区域
function resetUploadArea() {
    uploadResult.innerHTML = '';
    uploadProgress.style.display = 'none';
    document.querySelector('.progress-bar').style.width = '0%';
    imageInput.value = '';
}

// 保存内容
function saveContent() {
    const content = editor.innerHTML;
    const title = titleInput.value || '无标题';

    fetch('/save-content', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            content: content,
            title: title
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert('内容保存成功！');
            saveModal.style.display = 'none';
        } else {
            alert('保存失败：' + data.error);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('保存失败，请检查网络连接');
    });
}

// 加载内容列表
function loadContentList() {
    fetch('/list-contents')
    .then(response => response.json())
    .then(data => {
        const contentList = document.getElementById('contentList');
        contentList.innerHTML = '';

        if (data.length === 0) {
            contentList.innerHTML = '<p>暂无保存的内容</p>';
            return;
        }

        data.forEach(item => {
            const contentItem = document.createElement('div');
            contentItem.className = 'content-item';
            contentItem.innerHTML = `
                <h3>${item.title}</h3>
                <p>${new Date(item.timestamp).toLocaleString()}</p>
            `;
            contentItem.addEventListener('click', () => loadContent(item.filename));
            contentList.appendChild(contentItem);
        });
    })
    .catch(error => {
        console.error('Error:', error);
        document.getElementById('contentList').innerHTML = '<p>加载失败</p>';
    });
}

// 加载指定内容
function loadContent(filename) {
    fetch(`/load-content/${filename}`)
    .then(response => response.json())
    .then(data => {
        if (data.error) {
            alert('加载失败：' + data.error);
            return;
        }

        titleInput.value = data.title || '';
        editor.innerHTML = data.content || '';
        loadModal.style.display = 'none';
        alert('内容加载成功！');
    })
    .catch(error => {
        console.error('Error:', error);
        alert('加载失败，请检查网络连接');
    });
}

// 清空内容
function clearContent() {
    if (confirm('确定要清空所有内容吗？')) {
        editor.innerHTML = '';
        titleInput.value = '';
        editor.focus();
    }
}

// 编辑器快捷键
editor.addEventListener('keydown', function(e) {
    // Ctrl+B 粗体
    if (e.ctrlKey && e.key === 'b') {
        e.preventDefault();
        formatText('bold');
    }
    // Ctrl+I 斜体
    else if (e.ctrlKey && e.key === 'i') {
        e.preventDefault();
        formatText('italic');
    }
    // Ctrl+U 下划线
    else if (e.ctrlKey && e.key === 'u') {
        e.preventDefault();
        formatText('underline');
    }
});
