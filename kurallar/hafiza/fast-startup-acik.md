---
name: fast-startup-acik
description: "Kullanıcının Windows makinesinde Hızlı Başlatma açık; \"Kapat\" gerçek yeniden başlatma yapmaz"
metadata:
  node_type: memory
  type: project
  originSessionId: 975eebf9-cb48-479f-a912-c34b8d518227
  modified: 2026-11-13T22:23:55.683Z
---

Kullanıcının makinesinde (MSI GF75 Thin 9SC, Windows 10 Pro) Hızlı Başlatma
açık: `HKLM:\SYSTEM\CurrentControlSet\Control\Session Manager\Power` altında
`HiberbootEnabled = 1`.

**Why:** 14 Kasım 2026'da NVIDIA sürücü kurulumu sırasında kullanıcı
"yeniden başlattım" dedi ama `LastBootUpTime` 3 gün öncesini gösteriyordu ve
`PendingFileRenameOperations` temizlenmemişti. Hızlı Başlatma açıkken "Kapat"
hibrit bir uyku yapıyor, çekirdek oturumu korunuyor, bekleyen dosya işlemleri
işlenmiyor. Bu yüzden kurulum ikinci kez de başarısız oldu.

**How to apply:** Yeniden başlatma gerektiren bir işten sonra kullanıcının
sözüne güvenme, `(Get-WmiObject Win32_OperatingSystem).LastBootUpTime` ile
doğrula. Kullanıcıya "Kapat" değil, özellikle **"Yeniden Başlat"** demesini
söyle — bu seçenek Hızlı Başlatma'dan etkilenmez.
