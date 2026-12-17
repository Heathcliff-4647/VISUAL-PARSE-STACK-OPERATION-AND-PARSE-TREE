from datetime import datetime, timezone
import json
from extensions import db

class Student(db.Model):
    __tablename__ = 'students'

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    student_code = db.Column(db.String(64), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    histories = db.relationship('ParsingHistory', backref='student', lazy=True, cascade='all, delete-orphan')

    def to_dict(self):
        return {
            'id': self.id,
            'full_name': self.full_name,
            'student_code': self.student_code,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class ParsingHistory(db.Model):
    __tablename__ = 'parsing_history'

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id'), nullable=False, index=True)
    input_expression = db.Column(db.String(500), nullable=False)
    grammar = db.Column(db.Text, nullable=False)
    algorithm = db.Column(db.String(64), nullable=False, index=True)
    start_symbol = db.Column(db.String(32), nullable=False)
    accepted = db.Column(db.Boolean, default=False)
    total_steps = db.Column(db.Integer, default=0)
    parsing_result = db.Column(db.Text, nullable=True) # JSON or summary message
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    steps = db.relationship('ParsingStep', backref='history', lazy=True, cascade='all, delete-orphan', order_by='ParsingStep.step_number')
    parse_tree = db.relationship('ParseTree', backref='history', uselist=False, lazy=True, cascade='all, delete-orphan')

    def to_dict(self, include_steps=False, include_tree=False):
        data = {
            'id': self.id,
            'student_id': self.student_id,
            'student_name': self.student.full_name if self.student else None,
            'student_code': self.student.student_code if self.student else None,
            'input_expression': self.input_expression,
            'grammar': self.grammar,
            'algorithm': self.algorithm,
            'start_symbol': self.start_symbol,
            'accepted': self.accepted,
            'total_steps': self.total_steps,
            'parsing_result': self.parsing_result,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
        if include_steps:
            data['steps'] = [step.to_dict() for step in self.steps]
        if include_tree:
            data['tree'] = self.parse_tree.to_dict() if self.parse_tree else None
        return data

class ParsingStep(db.Model):
    __tablename__ = 'parsing_steps'

    id = db.Column(db.Integer, primary_key=True)
    history_id = db.Column(db.Integer, db.ForeignKey('parsing_history.id'), nullable=False, index=True)
    step_number = db.Column(db.Integer, nullable=False)
    stack_data = db.Column(db.Text, nullable=False) # JSON list of stack symbols/states
    remaining_input = db.Column(db.String(500), nullable=False)
    action = db.Column(db.String(128), nullable=False)
    production_rule = db.Column(db.String(256), default='')
    state_data = db.Column(db.Text, default='{}') # JSON extra metadata (e.g. current state, lookahead)

    def to_dict(self):
        try:
            stack = json.loads(self.stack_data)
        except Exception:
            stack = self.stack_data
        try:
            state = json.loads(self.state_data)
        except Exception:
            state = {}
        return {
            'step_number': self.step_number,
            'stack': stack,
            'remaining_input': self.remaining_input,
            'action': self.action,
            'production_rule': self.production_rule,
            'state_data': state
        }

class ParseTree(db.Model):
    __tablename__ = 'parse_trees'

    id = db.Column(db.Integer, primary_key=True)
    history_id = db.Column(db.Integer, db.ForeignKey('parsing_history.id'), nullable=False, index=True)
    tree_json = db.Column(db.Text, nullable=False)

    def to_dict(self):
        try:
            return json.loads(self.tree_json)
        except Exception:
            return {}
