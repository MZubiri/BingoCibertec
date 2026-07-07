import { Component, OnInit } from '@angular/core';
import { DatePipe, NgFor, NgIf } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { VerifyResponse } from '../../services/types';

@Component({
  selector: 'app-verify',
  standalone: true,
  imports: [NgIf, NgFor, DatePipe],
  templateUrl: './verify.component.html',
  styleUrl: './verify.component.css'
})
export class VerifyComponent implements OnInit {
  data: VerifyResponse | null = null;
  error = '';
  boardNumbers: string[][] = [];
  marked: boolean[][] = [];
  hasWon = false;
  winningPattern = '';
  showResetConfirmModal = false;
  winNotificationsEnabled = true;

  constructor(private route: ActivatedRoute, public api: ApiService) {}

  ngOnInit(): void {
    this.api.winNotificationsEnabled().subscribe({
      next: (res) => (this.winNotificationsEnabled = res.enabled),
      error: () => (this.winNotificationsEnabled = true)
    });

    const serial = this.route.snapshot.paramMap.get('serial') ?? '';
    this.api.verify(serial).subscribe({
      next: (data) => {
        this.data = data;
        if (data.numbersJson) {
          try {
            this.boardNumbers = JSON.parse(data.numbersJson);
            this.initMarked(data.serial);
          } catch (e) {
            console.error('Failed to parse numbersJson', e);
          }
        }
      },
      error: (err) => (this.error = err?.error?.message ?? 'No se pudo verificar el carton')
    });
  }

  initMarked(serial: string): void {
    // Try to load from localStorage first
    const saved = localStorage.getItem(`bingo_marked_${serial}`);
    if (saved) {
      try {
        this.marked = JSON.parse(saved);
        this.checkWin();
        return;
      } catch (e) {
        // ignore and fallback
      }
    }

    // Default 5x5 false, except center cell [2][2] (usually LIBRE)
    this.marked = Array(5).fill(null).map((_, r) =>
      Array(5).fill(null).map((_, c) => {
        if (r === 2 && c === 2) return true;
        if (this.boardNumbers[r]?.[c] === 'LIBRE') return true;
        return false;
      })
    );
    this.saveMarked(serial);
    this.checkWin();
  }

  saveMarked(serial: string): void {
    localStorage.setItem(`bingo_marked_${serial}`, JSON.stringify(this.marked));
  }

  toggleCell(r: number, c: number): void {
    // Don't toggle the free center cell
    if (r === 2 && c === 2) return;
    if (this.boardNumbers[r]?.[c] === 'LIBRE') return;

    this.marked[r][c] = !this.marked[r][c];
    if (this.data) {
      this.saveMarked(this.data.serial);
    }
    
    this.playClickSound();
    this.checkWin();
  }

  playClickSound(): void {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      // AudioContext not supported
    }
  }

  resetBoard(): void {
    if (!this.data) return;
    this.showResetConfirmModal = true;
  }

  confirmReset(): void {
    if (this.data) {
      localStorage.removeItem(`bingo_marked_${this.data.serial}`);
      this.initMarked(this.data.serial);
    }
    this.showResetConfirmModal = false;
  }

  cancelReset(): void {
    this.showResetConfirmModal = false;
  }

  checkWin(): void {
    this.hasWon = false;
    this.winningPattern = '';
    if (!this.winNotificationsEnabled) {
      return;
    }

    // Check rows
    for (let r = 0; r < 5; r++) {
      if (this.marked[r].every(v => v)) {
        this.hasWon = true;
        this.winningPattern = `Línea Horizontal ${r + 1}`;
        this.triggerConfetti();
        return;
      }
    }

    // Check columns
    for (let c = 0; c < 5; c++) {
      let colWin = true;
      for (let r = 0; r < 5; r++) {
        if (!this.marked[r][c]) colWin = false;
      }
      if (colWin) {
        this.hasWon = true;
        this.winningPattern = `Línea Vertical ${c + 1}`;
        this.triggerConfetti();
        return;
      }
    }

    // Diagonal 1 (\)
    let diag1Win = true;
    for (let i = 0; i < 5; i++) {
      if (!this.marked[i][i]) diag1Win = false;
    }
    if (diag1Win) {
      this.hasWon = true;
      this.winningPattern = 'Diagonal Principal';
      this.triggerConfetti();
      return;
    }

    // Diagonal 2 (/)
    let diag2Win = true;
    for (let i = 0; i < 5; i++) {
      if (!this.marked[i][4 - i]) diag2Win = false;
    }
    if (diag2Win) {
      this.hasWon = true;
      this.winningPattern = 'Diagonal Secundaria';
      this.triggerConfetti();
      return;
    }

    // Four corners (B1, O1, B5, O5)
    if (this.marked[0][0] && this.marked[0][4] && this.marked[4][0] && this.marked[4][4]) {
      this.hasWon = true;
      this.winningPattern = 'Cuatro Esquinas';
      this.triggerConfetti();
      return;
    }

    // Full card (Apagón)
    let fullWin = true;
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (!this.marked[r][c]) fullWin = false;
      }
    }
    if (fullWin) {
      this.hasWon = true;
      this.winningPattern = '¡Cartón Lleno (Apagón)!';
      this.triggerConfetti();
      return;
    }
  }

  triggerConfetti(): void {
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.inset = '0';
    container.style.pointerEvents = 'none';
    container.style.zIndex = '9999';
    container.style.overflow = 'hidden';
    document.body.appendChild(container);

    const colors = ['#004165', '#0075B0', '#009aa6', '#69be28', '#ffd700', '#ff4500'];
    for (let i = 0; i < 80; i++) {
      const p = document.createElement('div');
      p.style.position = 'absolute';
      p.style.width = Math.random() * 8 + 6 + 'px';
      p.style.height = Math.random() * 8 + 6 + 'px';
      p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      p.style.left = Math.random() * 100 + 'vw';
      p.style.top = '-10px';
      p.style.borderRadius = '50%';
      p.style.transform = `rotate(${Math.random() * 360}deg)`;
      
      const speed = Math.random() * 2.5 + 2.5;
      const delay = Math.random() * 1.5;
      p.style.transition = `top ${speed}s linear ${delay}s, left ${speed}s ease-in-out ${delay}s, transform ${speed}s linear ${delay}s`;
      
      container.appendChild(p);

      setTimeout(() => {
        p.style.top = '105vh';
        p.style.left = (parseFloat(p.style.left) + (Math.random() * 200 - 100)) + 'px';
        p.style.transform = `rotate(${Math.random() * 800}deg)`;
      }, 50);
    }

    setTimeout(() => {
      container.remove();
    }, 5000);
  }

  canDownloadPdf(): boolean {
    return this.data?.status === 'ASSIGNED';
  }
}
