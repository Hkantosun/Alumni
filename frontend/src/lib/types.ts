export type Role = 'student' | 'alumni' | 'academic_staff' | 'admin'

export interface PanelUser {
  id: number
  name?: string
  first_name?: string
  last_name?: string
  email: string
  role: Role
  phone?: string | null
  profile_image_url?: string | null
  is_active?: boolean
  is_verified?: boolean
  created_at?: string
}

export interface RoleProfile {
  id: number
  department_code?: string | null
  department_name?: string | null
  graduation_year?: number | null
  degree?: string | null
  current_job_title?: string | null
  current_company?: string | null
  current_city?: string | null
  available_for_mentorship?: boolean
  student_number?: string | null
  enrollment_year?: number | null
  expected_graduation_year?: number | null
  interests?: string | null
  academic_title?: string | null
  office_location?: string | null
  research_areas?: string | null
}

export type ApplicationStatus = 'pending' | 'reviewed' | 'accepted' | 'rejected' | (string & {})

/** formatApplicationRow minus resume_url and cover_letter (stripped by the API). */
export interface Application {
  id: number
  job_posting_id: number
  jobTitle: string | null
  jobCompany: string | null
  applicant_user_id: number
  applicantName: string | null
  applicantEmail: string | null
  status: ApplicationStatus
  created_at: string
  updated_at: string
}

export interface JobPosting {
  id: number
  posted_by_user_id: number
  postedBy: string | null
  poster_email?: string | null
  department_id: number | null
  department_code?: string | null
  department_name?: string | null
  title: string
  company: string
  location: string | null
  job_type: string | null
  description: string | null
  application_link: string | null
  is_active: boolean
  created_at: string
  expires_at: string | null
}

export interface Announcement {
  id: number
  author_id: number
  author: string
  title: string
  content: string
  category: string
  is_pinned: boolean
  created_at: string
  updated_at: string
}

export interface Department {
  id: number
  code: string
  name: string
  faculty: string
  description: string | null
  jobPostingsCount?: number
  usersCount?: number
  created_at: string
}

export interface AvailableMentor {
  alumni_profile_id: number
  current_job_title: string | null
  current_company: string | null
  department_code: string | null
  name: string
}

export type MentorshipStatus = 'pending' | 'accepted' | 'rejected' | 'completed' | (string & {})

/** Student view carries mentor_*, alumni view carries student_*. */
export interface MentorshipRequest {
  id: number
  status: MentorshipStatus
  request_message: string
  mentor_name?: string
  mentor_company?: string | null
  student_name?: string
  student_email?: string
}

export interface DashboardData {
  user: PanelUser
  roleProfile: RoleProfile | null
  myApplications: Application[]
  myJobPostings: JobPosting[]
  availableMentors: AvailableMentor[]
  mentorshipRequests: MentorshipRequest[]
  recentAnnouncements: Announcement[]
}

export interface AdminData {
  user: PanelUser
  users: PanelUser[]
  departments: Department[]
  announcements: Announcement[]
  jobPostings: JobPosting[]
  applications: Application[]
}
