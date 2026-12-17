import json
from extensions import db
from database.models import ParsingHistory, ParsingStep, ParseTree

class HistoryService:
    @staticmethod
    def save_session(student_id: int, input_expr: str, grammar_text: str, algorithm: str,
                     start_symbol: str, parse_result: dict) -> ParsingHistory:
        """
        Persists a parsing session to the database.
        """
        accepted = parse_result.get('accepted', False)
        steps_data = parse_result.get('steps', [])
        total_steps = len(steps_data)
        summary_result = f"{'Accepted' if accepted else 'Rejected'}: {parse_result.get('error_message') or 'Syntax valid'}"

        history_entry = ParsingHistory(
            student_id=student_id,
            input_expression=input_expr,
            grammar=grammar_text,
            algorithm=algorithm,
            start_symbol=start_symbol,
            accepted=accepted,
            total_steps=total_steps,
            parsing_result=summary_result
        )
        db.session.add(history_entry)
        db.session.flush() # obtain history_entry.id

        # Save steps
        for step in steps_data:
            step_record = ParsingStep(
                history_id=history_entry.id,
                step_number=step.get('step_number', 0),
                stack_data=json.dumps(step.get('stack', [])),
                remaining_input=step.get('remaining_input', ''),
                action=step.get('action', ''),
                production_rule=step.get('production_rule', ''),
                state_data=json.dumps(step.get('state_data', {}))
            )
            db.session.add(step_record)

        # Save parse tree
        if parse_result.get('parse_tree'):
            tree_record = ParseTree(
                history_id=history_entry.id,
                tree_json=json.dumps(parse_result['parse_tree'])
            )
            db.session.add(tree_record)

        db.session.commit()
        return history_entry

    @staticmethod
    def get_student_history(student_id: int, search: str = '', algorithm: str = '',
                            status: str = '', sort: str = 'newest'):
        """
        Retrieves history entries for a specific student with search/filter/sort.
        """
        query = ParsingHistory.query.filter_by(student_id=student_id)

        if search:
            query = query.filter(ParsingHistory.input_expression.ilike(f"%{search}%"))

        if algorithm and algorithm != 'all':
            query = query.filter(ParsingHistory.algorithm == algorithm)

        if status == 'accepted':
            query = query.filter(ParsingHistory.accepted == True)
        elif status == 'rejected':
            query = query.filter(ParsingHistory.accepted == False)

        if sort == 'oldest':
            query = query.order_by(ParsingHistory.created_at.asc())
        else:
            query = query.order_by(ParsingHistory.created_at.desc())

        return query.all()

    @staticmethod
    def get_history_detail(history_id: int, student_id: int):
        """
        Fetches full detail of a specific session, verifying ownership.
        """
        entry = ParsingHistory.query.filter_by(id=history_id, student_id=student_id).first()
        if not entry:
            return None
        return entry.to_dict(include_steps=True, include_tree=True)

    @staticmethod
    def delete_history_entry(history_id: int, student_id: int) -> bool:
        entry = ParsingHistory.query.filter_by(id=history_id, student_id=student_id).first()
        if not entry:
            return False
        db.session.delete(entry)
        db.session.commit()
        return True
