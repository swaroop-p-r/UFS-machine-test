import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { CvService } from '../services/cv.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-cv-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './cv-form.html',
  styleUrls: ['./cv-form.scss']
})
export class CvFormComponent implements OnInit {
  cvForm!: FormGroup;
  isEditMode = false;
  userId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private cvService: CvService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initForm();

    // Check for ID in URL to determine if we are in Edit Mode
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.isEditMode = true;
      this.userId = +id;
      this.loadUserData(this.userId);
    }
  }

  initForm() {
    this.cvForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      summary: [''],
      experiences: this.fb.array([]),
      education: this.fb.array([]),
      skills: ['']
    });
  }

  // Getters for easier access to FormArrays
  get experiences(): FormArray {
    return this.cvForm.get('experiences') as FormArray;
  }

  get education(): FormArray {
    return this.cvForm.get('education') as FormArray;
  }

  // Add/Remove methods for Experience
  addExperience() {
    this.experiences.push(this.fb.group({
      company: ['', Validators.required],
      role: ['', Validators.required],
      start: ['', Validators.required],
      end: ['']
    }));
  }

  removeExperience(index: number) {
    this.experiences.removeAt(index);
  }

  // Add/Remove methods for Education
  addEducation() {
    this.education.push(this.fb.group({
      college: ['', Validators.required],
      degree: ['', Validators.required],
      start: ['', Validators.required],
      end: ['']
    }));
  }

  removeEducation(index: number) {
    this.education.removeAt(index);
  }

  // Load User Data for Editing
  loadUserData(id: number) {
    this.cvService.getUserById(id).subscribe({
      next: (data) => {
        console.log('Data received:', data);

        // 1. Patch basic fields
        this.cvForm.patchValue({
          name: data.name,
          email: data.email,
          phone: data.phone,
          summary: data.summary,
          skills: data.skills
        });

        // 2. Map and Push Experiences
        this.experiences.clear();
        if (data.experiences) {
          data.experiences.forEach((exp: any) => {
            this.experiences.push(this.fb.group({
              company: [exp.company, Validators.required],
              role: [exp.role, Validators.required],
              // Format date for HTML input (YYYY-MM-DD)
              start: [exp.start_date ? exp.start_date.split('T')[0] : '', Validators.required],
              end: [exp.end_date ? exp.end_date.split('T')[0] : '']
            }));
          });
        }

        // 3. Map and Push Education
        this.education.clear();
        if (data.education) {
          data.education.forEach((edu: any) => {
            this.education.push(this.fb.group({
              // Handles both 'college' and 'institution' keys from DB
              college: [edu.institution || edu.college, Validators.required],
              degree: [edu.degree, Validators.required],
              start: [edu.start_year || edu.start, Validators.required],
              end: [edu.end_year || edu.end]
            }));
          });
        }
      },
      error: (err) => console.error('Fetch error:', err)
    });
  }

  onSubmit() {
    if (this.cvForm.valid) {
      if (this.isEditMode && this.userId) {
        this.cvService.updateUser(this.userId, this.cvForm.value).subscribe({
          next: () => {
            alert('CV Updated Successfully');
            this.router.navigate(['/list']);
          },
          error: (err) => alert('Update failed: ' + err.message)
        });
      } else {
        this.cvService.createUser(this.cvForm.value).subscribe({
          next: () => {
            alert('User added successfully');
            this.router.navigate(['/list']);
          },
          error: (err) => alert('Error adding user')
        });
      }
    } else {
      // Mark all fields as touched to show validation errors
      this.cvForm.markAllAsTouched();
    }
  }
}