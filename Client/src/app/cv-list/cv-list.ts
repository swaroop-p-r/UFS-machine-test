// import { Component, OnInit } from '@angular/core';
// import { CommonModule } from '@angular/common'; // Required for *ngFor and date pipe
// import { CvService } from '../services/cv.service';

// @Component({
//   selector: 'app-cv-list',
//   standalone: true,           // 1. Add this
//   imports: [CommonModule],    // 2. Add this
//   templateUrl: './cv-list.html',
//   styleUrls: ['./cv-list.scss']
// })
// export class CvListComponent implements OnInit {
//   users: any[] = [];

//   constructor(private cvService: CvService) {}

//   ngOnInit(): void {
//     this.loadUsers();
//   }

//   loadUsers() {
//     this.cvService.getUsers().subscribe(data => this.users = data);
//   }

//   editUser(user: any) {
//     // Navigate to form with user data
//   }

//   generatePDF(user: any) {
//     this.cvService.generatePDF(user.id).subscribe(blob => {
//       const url = window.URL.createObjectURL(blob);
//       window.open(url);
//     });
//   }
// }


import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CvService } from '../services/cv.service';
import { Router, RouterModule } from '@angular/router'; // Ensure Router is here

@Component({
  selector: 'app-cv-list',
  standalone: true,
  imports: [CommonModule, RouterModule], // Must include RouterModule to use routerLink or navigate
  templateUrl: './cv-list.html',
  styleUrls: ['./cv-list.scss']
})
export class CvListComponent implements OnInit {
  users: any[] = [];
  pagedUsers: any[] = []; 
  
  currentPage: number = 1;
  pageSize: number = 5; 

  // The constructor MUST inject the router
  constructor(private cvService: CvService, private router: Router) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
  this.cvService.getUsers().subscribe({
    next: (data) => {
      this.users = data;
      // Force the pagination update immediately after data arrives
      this.updatePagedUsers(); 
    },
    error: (err) => console.error('Error loading users:', err)
  });
}

  updatePagedUsers() {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.pagedUsers = this.users.slice(startIndex, endIndex);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagedUsers();
    }
  }

  get totalPages(): number {
    return Math.ceil(this.users.length / this.pageSize);
  }

  editUser(user: any) {
    // Navigates to the edit path defined in app.routes.ts
    this.router.navigate(['/edit', user.id]);
  }

  generatePDF(user: any) {
    this.cvService.generatePDF(user.id).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${user.name}_CV.pdf`;
        link.click();
        window.URL.revokeObjectURL(url); // Clean up the URL object
      },
      error: (err) => console.error('PDF generation error:', err)
    });
  }
}