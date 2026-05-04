from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId
from datetime import datetime

from app.config.db import get_db
from app.schemas.task_schemas import TestSubmit
from app.utils.auth import get_current_user
from app.utils.helpers import serialize

router = APIRouter(prefix="/test", tags=["Tests"])


@router.get("/{task_id}")
async def get_test(task_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    task = await db.tasks.find_one({"_id": ObjectId(task_id), "user_id": current_user["id"]})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    questions = task.get("test_questions", [])
    # Strip correct answers before sending to client
    safe_questions = []
    for i, q in enumerate(questions):
        safe_q = {k: v for k, v in q.items() if k != "correct_answer"}
        safe_q["index"] = i
        safe_questions.append(safe_q)

    return {
        "task_id": task_id,
        "task_title": task["title"],
        "questions": safe_questions,
        "total": len(safe_questions),
        "existing_result": task.get("test_result"),
    }


@router.post("/submit")
async def submit_test(body: TestSubmit, current_user: dict = Depends(get_current_user)):
    db = get_db()
    task = await db.tasks.find_one({"_id": ObjectId(body.task_id), "user_id": current_user["id"]})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    questions = task.get("test_questions", [])
    if not questions:
        raise HTTPException(status_code=400, detail="No test questions found for this task. Generate a test first.")

    if len(body.answers) != len(questions):
        raise HTTPException(
            status_code=400,
            detail=f"Expected {len(questions)} answers, got {len(body.answers)}"
        )

    correct_count = 0
    detailed_results = []
    for i, (q, user_answer) in enumerate(zip(questions, body.answers)):
        is_correct = user_answer.strip().lower() == str(q.get("correct_answer", "")).strip().lower()
        if is_correct:
            correct_count += 1
        detailed_results.append({
            "question": q["question"],
            "your_answer": user_answer,
            "correct_answer": q.get("correct_answer"),
            "is_correct": is_correct,
        })

    total = len(questions)
    score = correct_count
    percentage = round((correct_count / total) * 100, 1)
    passed = percentage >= 70

    test_result = {
        "score": score,
        "total_questions": total,
        "percentage": percentage,
        "passed": passed,
        "completed_at": datetime.utcnow(),
        "detailed_results": detailed_results,
    }

    update_data = {
        "test_result": test_result,
        "status": "completed" if passed else "in-progress",
    }
    if passed:
        update_data["completed_at"] = datetime.utcnow()

    await db.tasks.update_one(
        {"_id": ObjectId(body.task_id)},
        {"$set": update_data}
    )

    # Create notification
    msg = f"✅ You passed the test for '{task['title']}' with {percentage}%!" if passed else \
          f"❌ You scored {percentage}% on '{task['title']}'. Keep practicing!"
    await db.notifications.insert_one({
        "user_id": current_user["id"],
        "message": msg,
        "read": False,
        "created_at": datetime.utcnow(),
    })

    return {
        "result": test_result,
        "task_id": body.task_id,
    }
