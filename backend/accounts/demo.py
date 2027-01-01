import secrets
from datetime import timedelta

from django.contrib.auth.models import User
from django.db import transaction
from django.utils import timezone

from interview_prep.models import StudyCalendar, Todo, UserTodoProgress
from jobs.models import JobApplication

DEMO_PREFIX = "demo_"
DEMO_EMAIL_DOMAIN = "@demo.invalid"
DEMO_TTL_HOURS = 24
MAX_DEMO_USERS = 100

DEMO_JOBS = [
    ("Northwind Labs", "Backend Developer Intern", JobApplication.Status.APPLIED, 6, 3, "Referred by a senior. Follow up next week."),
    ("Acme Analytics", "Data Analyst", JobApplication.Status.INTERVIEW, 12, None, "Round 1 cleared. SQL and a case study are next."),
    ("Globex Systems", "Full Stack Engineer", JobApplication.Status.NOT_APPLIED, None, 2, "Tailor the resume and write a short cover letter."),
    ("Initech", "ML Engineer (Fresher)", JobApplication.Status.OFFER, 25, None, "Offer received. Ask about the joining date."),
    ("Umbrella Health", "Frontend Developer", JobApplication.Status.REJECTED, 18, None, "Rejected after the assessment. Revisit React testing."),
    ("Hooli Cloud", "Software Engineer I", JobApplication.Status.NOT_APPLIED, None, 6, "Deadline is close. Practice graph problems first."),
]


def _demo_users():
    return User.objects.filter(
        username__startswith=DEMO_PREFIX,
        email__endswith=DEMO_EMAIL_DOMAIN,
        is_staff=False,
        is_superuser=False,
    )


def _new_username():
    for _ in range(10):
        name = DEMO_PREFIX + secrets.token_hex(4)
        if not User.objects.filter(username=name).exists():
            return name
    raise RuntimeError("Could not generate a unique demo username")


def _seed_jobs(user, today):
    for company, role, status, applied_ago, deadline_in, notes in DEMO_JOBS:
        JobApplication.objects.create(
            user=user,
            company=company,
            role=role,
            job_link="https://example.com/careers/" + company.lower().replace(" ", "-"),
            status=status,
            date_applied=today - timedelta(days=applied_ago) if applied_ago is not None else None,
            deadline=today + timedelta(days=deadline_in) if deadline_in is not None else None,
            notes=notes,
        )


def _seed_interview_progress(user, now):
    todos = list(Todo.objects.order_by("topic__role_id", "topic_id", "order_index")[:9])
    if not todos:
        return

    days_ago = [5, 4, 3, 2, 1, 0]
    per_day = {}
    for index, todo in enumerate(todos):
        when = now - timedelta(days=days_ago[index % len(days_ago)])
        UserTodoProgress.objects.create(user=user, todo=todo, completed=True, completed_at=when)
        per_day[when.date()] = per_day.get(when.date(), 0) + 1

    for day, count in per_day.items():
        StudyCalendar.objects.create(user=user, date=day, tasks_completed=count)


@transaction.atomic
def create_demo_user():
    username = _new_username()
    user = User.objects.create_user(username=username, email=username + DEMO_EMAIL_DOMAIN)
    now = timezone.now()
    _seed_jobs(user, now.date())
    _seed_interview_progress(user, now)
    return user


def purge_old_demo_users(max_age_hours=DEMO_TTL_HOURS):
    cutoff = timezone.now() - timedelta(hours=max_age_hours)
    old = _demo_users().filter(date_joined__lt=cutoff)
    count = old.count()
    old.delete()
    return count


def demo_user_count():
    return _demo_users().count()